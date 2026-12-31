package dev.steady.app.backtest.application.execution;

import dev.steady.app.backtest.application.port.in.CalculateInvestmentResultUsecase;
import dev.steady.app.backtest.application.port.out.TradingEngine;
import dev.steady.app.backtest.domain.backtest.AvailableInstrument;
import dev.steady.app.backtest.domain.backtest.InvestmentConditions;
import dev.steady.app.backtest.domain.result.InvestmentResult;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
class RemoteInvestmentCalculator implements CalculateInvestmentResultUsecase {
    private final TradingEngine engine;

    @Override
    public List<AvailableInstrument> instruments() {
        return engine.instruments();
    }

    @Override
    public InvestmentResult calculate(InvestmentConditions conditions) {
        return engine.calculate(conditions);
    }
}
