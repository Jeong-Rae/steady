package dev.steady.app.backtest.adapter.in.web.controller;

import dev.steady.app.backtest.adapter.in.web.dto.BacktestRequest;
import dev.steady.app.backtest.adapter.in.web.dto.BacktestResponse;
import dev.steady.app.backtest.adapter.in.web.stream.NdjsonStream;
import dev.steady.app.backtest.application.port.in.RunBacktestUsecase;
import dev.steady.app.backtest.application.replay.BacktestReplay;
import jakarta.servlet.http.HttpServletResponse;
import java.time.Duration;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.StreamingResponseBody;

@RestController
@RequiredArgsConstructor
public class BacktestController {
    private final RunBacktestUsecase backtests;
    private final NdjsonStream streams;

    @PostMapping("/api/backtests")
    public BacktestResponse run(@RequestBody BacktestRequest request) {
        var result = backtests.run(request.toBacktest());
        return BacktestResponse.from(result);
    }

    @PostMapping("/api/backtests/stream")
    public StreamingResponseBody stream(@RequestBody BacktestRequest request, HttpServletResponse response) {
        var result = backtests.run(request.toBacktest());
        var steps = new BacktestReplay(result, request.initialCash());
        return streams.write(response, steps, Duration.ofMillis(100));
    }
}
