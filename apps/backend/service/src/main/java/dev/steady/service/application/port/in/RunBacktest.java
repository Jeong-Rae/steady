package dev.steady.service.application.port.in;

import dev.steady.contract.Backtest;
import dev.steady.contract.Result;

public interface RunBacktest {
    Result run(Backtest request);
}
