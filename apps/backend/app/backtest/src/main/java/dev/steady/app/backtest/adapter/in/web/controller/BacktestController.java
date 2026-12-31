package dev.steady.app.backtest.adapter.in.web.controller;

import dev.steady.app.backtest.adapter.in.web.dto.BacktestRequest;
import dev.steady.app.backtest.adapter.in.web.dto.BacktestResponse;
import dev.steady.app.backtest.adapter.in.web.stream.NdjsonStream;
import dev.steady.app.backtest.application.port.in.CalculateInvestmentResultUsecase;
import dev.steady.app.backtest.application.replay.InvestmentResultReplay;
import dev.steady.app.backtest.domain.backtest.AvailableInstrument;
import jakarta.servlet.http.HttpServletResponse;
import java.time.Duration;
import java.util.List;
import java.util.Spliterators;
import java.util.stream.StreamSupport;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.StreamingResponseBody;

@RestController
@RequiredArgsConstructor
public class BacktestController {
    private final CalculateInvestmentResultUsecase calculations;
    private final NdjsonStream streams;

    @GetMapping("/api/backtests/instruments")
    public List<AvailableInstrument> instruments() {
        return calculations.instruments();
    }

    @PostMapping("/api/backtests")
    public BacktestResponse calculate(@RequestBody BacktestRequest request) {
        var result = calculations.calculate(request.toInvestmentConditions());
        return BacktestResponse.from(result);
    }

    @PostMapping("/api/backtests/stream")
    public StreamingResponseBody stream(@RequestBody BacktestRequest request, HttpServletResponse response) {
        var result = calculations.calculate(request.toInvestmentConditions());
        var steps = new InvestmentResultReplay(result, request.initialCash());
        var records = StreamSupport.stream(Spliterators.spliteratorUnknownSize(steps, 0), false)
                .map(step -> BacktestResponse.ReplayStep.from(result.currency(), step));
        return streams.write(response, records.iterator(), Duration.ofMillis(100));
    }
}
