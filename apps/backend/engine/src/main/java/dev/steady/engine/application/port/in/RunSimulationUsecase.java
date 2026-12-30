package dev.steady.engine.application.port.in;

import dev.steady.engine.domain.backtest.Backtest;
import dev.steady.engine.domain.portfolio.BacktestResult;
import dev.steady.engine.domain.shared.money.Currency;
import java.time.LocalDate;
import java.util.List;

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

    List<AvailableInstrument> instruments();

    record AvailableInstrument(String symbol, String name, Currency currency, LocalDate firstDate, LocalDate lastDate) {}
}
