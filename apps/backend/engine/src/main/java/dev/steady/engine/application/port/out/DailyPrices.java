package dev.steady.engine.application.port.out;

import dev.steady.contract.Result.Candle;
import java.util.List;

public interface DailyPrices {
    List<Candle> load();
}
