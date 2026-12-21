package dev.steady.engine.adapter.in.web;

import dev.steady.contract.BacktestRequest;
import dev.steady.contract.BacktestResponse;
import dev.steady.engine.application.port.in.RunBacktestUsecase;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
class BacktestController {
    private final RunBacktestUsecase backtests;

    BacktestController(RunBacktestUsecase backtests) {
        this.backtests = backtests;
    }

    @PostMapping("/simulations")
    BacktestResponse run(@RequestBody BacktestRequest request) {
        var result = backtests.run(request.toBacktest());
        return BacktestResponse.from(result);
    }
}
