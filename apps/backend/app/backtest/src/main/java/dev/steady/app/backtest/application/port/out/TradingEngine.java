package dev.steady.app.backtest.application.port.out;

import dev.steady.app.backtest.domain.backtest.AvailableInstrument;
import dev.steady.app.backtest.domain.backtest.Backtest;
import dev.steady.app.backtest.domain.result.BacktestResult;
import java.util.List;

public interface TradingEngine {
    BacktestResult simulate(Backtest backtest);

    List<AvailableInstrument> instruments();
}
