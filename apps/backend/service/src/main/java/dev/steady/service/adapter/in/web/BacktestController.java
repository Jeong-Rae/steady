package dev.steady.service.adapter.in.web;

import dev.steady.contract.BacktestRequest;
import dev.steady.contract.BacktestResponse;
import dev.steady.service.application.port.in.RunBacktestUsecase;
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
        var backtest = request.toBacktest();
        var result = switch (request.strategy()) {
            case BUY_AND_HOLD -> backtests.buyAndHold(backtest);
            case SMA_CROSSOVER -> backtests.smaCrossover(backtest, request.toMovingAveragePeriods());
        };

        return BacktestResponse.from(result);
    }
}
