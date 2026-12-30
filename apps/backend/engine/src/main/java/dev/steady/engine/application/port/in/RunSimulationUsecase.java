package dev.steady.engine.application.port.in;

import dev.steady.engine.domain.backtest.Backtest;
import dev.steady.engine.domain.portfolio.BacktestResult;
import java.time.LocalDate;
import java.util.Map;

public interface RunSimulationUsecase {
    /**
     * 선택한 전략을 실행하고 체결 내역과 종가 기준 성과를 반환합니다.
     *
     * <ul>
     *   <li>{@code throw UnavailableTradingPeriodException:} 수집 범위를 벗어난 기간</li>
     *   <li>{@code throw UnavailableTradingPeriodException:} 요청 기간에 거래일 없음</li>
     *   <li>{@code throw UnavailableTradingPeriodException:} 장기 이동평균 계산에 필요한 선행 거래일 부족</li>
     * </ul>
     */
    BacktestResult run(Backtest backtest);

    Map<String, TradingDates> tradingDates();

    record TradingDates(LocalDate firstDate, LocalDate lastDate) {}
}
