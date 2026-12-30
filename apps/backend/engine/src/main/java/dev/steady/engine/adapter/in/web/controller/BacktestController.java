package dev.steady.engine.adapter.in.web.controller;

import dev.steady.engine.adapter.in.web.dto.BacktestRequest;
import dev.steady.engine.adapter.in.web.dto.BacktestResponse;
import dev.steady.engine.application.port.in.RunSimulationUsecase.AvailableInstrument;
import dev.steady.engine.application.port.in.RunSimulationUsecase;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class BacktestController {
    private final RunSimulationUsecase simulations;

    public BacktestController(RunSimulationUsecase simulations) {
        this.simulations = simulations;
    }

    @GetMapping("/simulations/instruments")
    public List<AvailableInstrument> instruments() {
        return simulations.instruments();
    }

    @PostMapping("/simulations")
    public BacktestResponse run(@RequestBody BacktestRequest request) {
        var result = simulations.run(request.toBacktest());
        return BacktestResponse.from(result);
    }
}
