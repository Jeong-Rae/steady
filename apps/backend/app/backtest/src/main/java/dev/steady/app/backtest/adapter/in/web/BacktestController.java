package dev.steady.app.backtest.adapter.in.web;

import dev.steady.app.backtest.adapter.http.BacktestRequest;
import dev.steady.app.backtest.adapter.http.BacktestResponse;
import dev.steady.app.backtest.application.port.in.RunBacktestUsecase;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
class BacktestController {
    private final RunBacktestUsecase backtests;

    BacktestController(RunBacktestUsecase backtests) {
        this.backtests = backtests;
    }

    @PostMapping("/api/backtests")
    BacktestResponse run(@RequestBody BacktestRequest request) {
        var result = backtests.run(request.toBacktest());
        return BacktestResponse.from(result);
    }
}
