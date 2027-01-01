package dev.steady.engine.application.port.in;

import dev.steady.engine.domain.backtest.InvestmentConditions;
import dev.steady.engine.domain.portfolio.InvestmentResult;
import dev.steady.engine.domain.shared.money.Currency;
import java.time.LocalDate;
import java.util.List;

public interface CalculateInvestmentResultUsecase {
    /**
     * 투자 조건에 따라 거래 내역과 종가 기준 투자 결과를 계산합니다.
     *
     * <ul>
     *   <li>{@code throw UnavailableTradingPeriodException:} 수집 범위를 벗어난 기간</li>
     *   <li>{@code throw UnavailableTradingPeriodException:} 요청 기간에 거래일 없음</li>
     *   <li>{@code throw UnavailableTradingPeriodException:} 장기 이동평균 계산에 필요한 선행 거래일 부족</li>
     * </ul>
     */
    InvestmentResult calculate(InvestmentConditions conditions);

    List<AvailableInstrument> instruments();

    record AvailableInstrument(String symbol, String name, Currency currency, LocalDate firstDate, LocalDate lastDate) {}
}
