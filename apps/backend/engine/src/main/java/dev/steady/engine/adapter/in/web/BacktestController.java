package dev.steady.engine.adapter.in.web;

import dev.steady.engine.application.port.in.RunSimulation;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
class BacktestController {
    private final RunSimulation simulations;

    BacktestController(RunSimulation simulations) {
        this.simulations = simulations;
    }

    @PostMapping("/simulations")
    BacktestResponse run(@RequestBody BacktestRequest request) {
        var result = simulations.run(request.toBacktest());
        return BacktestResponse.from(result);
    }
}
