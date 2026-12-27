package dev.steady.app.backtest.adapter.in.web;

import dev.steady.app.backtest.adapter.http.BacktestRequest;
import dev.steady.app.backtest.adapter.http.BacktestResponse;
import dev.steady.app.backtest.application.port.in.RunBacktestUsecase;
import dev.steady.app.backtest.domain.EquityPoint;
import dev.steady.app.backtest.domain.Fill;
import jakarta.servlet.http.HttpServletResponse;
import java.io.InterruptedIOException;
import java.util.List;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.StreamingResponseBody;
import tools.jackson.databind.json.JsonMapper;

@RestController
class BacktestController {
    private final RunBacktestUsecase backtests;
    private final JsonMapper json;

    BacktestController(RunBacktestUsecase backtests, JsonMapper json) {
        this.json = json;
        this.backtests = backtests;
    }

    @PostMapping("/api/backtests")
    BacktestResponse run(@RequestBody BacktestRequest request) {
        var result = backtests.run(request.toBacktest());
        return BacktestResponse.from(result);
    }

    @PostMapping("/api/backtests/stream")
    StreamingResponseBody stream(@RequestBody BacktestRequest request, HttpServletResponse response) {
        var result = backtests.run(request.toBacktest());
        var series = result.series();
        var fills = result.fills();
        int batchSize = Math.ceilDiv(series.size(), 20);

        response.setContentType(MediaType.APPLICATION_NDJSON_VALUE);
        return output -> {
            long peak = request.initialCash();
            double drawdown = 0;
            int fillIndex = 0;
            for (int start = 0; start < series.size(); start += batchSize) {
                int end = Math.min(start + batchSize, series.size());
                var days = series.subList(start, end);
                for (var day : days) {
                    peak = Math.max(peak, day.equity());
                    drawdown = Math.max(drawdown, (double) (peak - day.equity()) / peak);
                }
                var date = days.getLast().candle().date();
                int firstFill = fillIndex;
                while (fillIndex < fills.size() && !fills.get(fillIndex).date().isAfter(date)) {
                    fillIndex++;
                }

                boolean complete = end == series.size();
                long equity = days.getLast().equity();
                double gain = (double) (equity - request.initialCash()) / request.initialCash();
                var step = new Step(start, complete, days, fills.subList(firstFill, fillIndex),
                        complete ? result.finalEquity() : equity,
                        complete ? result.cumulativeReturn() : gain,
                        complete ? result.maxDrawdown() : drawdown);
                output.write(json.writeValueAsBytes(step));
                output.write('\n');
                response.flushBuffer();
                if (!complete) {
                    try {
                        Thread.sleep(100);
                    } catch (InterruptedException interrupted) {
                        Thread.currentThread().interrupt();
                        throw new InterruptedIOException();
                    }
                }
            }
        };
    }

    private record Step(int start, boolean complete, List<EquityPoint> series, List<Fill> fills,
                        long finalEquity, double cumulativeReturn, double maxDrawdown) {}
}
