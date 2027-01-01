package dev.steady.app.backtest.application.port.out;

import dev.steady.app.backtest.domain.backtest.AvailableInstrument;
import dev.steady.app.backtest.domain.backtest.InvestmentConditions;
import dev.steady.app.backtest.domain.result.InvestmentResult;
import java.util.List;

public interface TradingEngine {
    InvestmentResult calculate(InvestmentConditions conditions);

    List<AvailableInstrument> instruments();
}
