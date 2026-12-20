package dev.steady.service.application.port.out;

import dev.steady.contract.Backtest;
import dev.steady.contract.Result;

public interface TradingEngine {
    Result run(Backtest request);
}
