package dev.steady.engine.application.port.out;

import dev.steady.contract.MovingAveragePeriods;
import dev.steady.engine.domain.TradeSignal;
import dev.steady.engine.domain.TradingWindow;
import java.util.List;

public interface CrossoverSignals {
    /** 실행 기간의 각 거래일 시가에 적용할 신호를 거래일 순서대로 반환합니다. */
    List<TradeSignal> atOpen(TradingWindow window, MovingAveragePeriods periods);
}
