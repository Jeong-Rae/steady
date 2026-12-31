package dev.steady.engine.adapter.in.web.controller;

import dev.steady.engine.adapter.in.web.dto.BacktestRequest;
import dev.steady.engine.adapter.in.web.dto.BacktestResponse;
import dev.steady.engine.application.port.in.CalculateInvestmentResultUsecase.AvailableInstrument;
import dev.steady.engine.application.port.in.CalculateInvestmentResultUsecase;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class BacktestController {
    private final CalculateInvestmentResultUsecase calculations;

    public BacktestController(CalculateInvestmentResultUsecase calculations) {
        this.calculations = calculations;
    }

    @GetMapping("/simulations/instruments")
    public List<AvailableInstrument> instruments() {
        return calculations.instruments();
    }

    @PostMapping("/simulations")
    public BacktestResponse calculate(@RequestBody BacktestRequest request) {
        var result = calculations.calculate(request.toInvestmentConditions());
        return BacktestResponse.from(result);
    }
}
