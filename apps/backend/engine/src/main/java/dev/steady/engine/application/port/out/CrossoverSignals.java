package dev.steady.engine.application.port.out;

import dev.steady.engine.domain.shared.Candle;
import dev.steady.engine.domain.strategy.MovingAveragePeriods;
import dev.steady.engine.domain.strategy.TradeSignal;
import java.util.List;
import java.util.function.IntFunction;

public interface CrossoverSignals {
    /** 일봉 인덱스로 해당 거래일 종가의 교차 신호를 조회합니다. */
    IntFunction<TradeSignal> atClose(List<Candle> history, MovingAveragePeriods periods);
}
