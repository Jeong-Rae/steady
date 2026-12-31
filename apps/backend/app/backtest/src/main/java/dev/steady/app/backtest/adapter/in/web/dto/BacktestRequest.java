package dev.steady.app.backtest.adapter.in.web.dto;

import dev.steady.app.backtest.domain.backtest.InvestmentConditions;
import dev.steady.app.backtest.domain.strategy.Strategy;
import dev.steady.app.backtest.domain.strategy.StrategySelection;
import java.time.LocalDate;

public record BacktestRequest(String symbol, Strategy strategy, LocalDate start, LocalDate end,
                              long initialCash, Integer shortPeriod, Integer longPeriod) {
    /**
     * 요청을 검증하고 전략과 투자 조건을 반환합니다.
     *
     * <ul>
     *   <li>{@code throw InvalidInvestmentConditionsException:} 전략 누락 또는 전략과 맞지 않는 이동평균 기간</li>
     *   <li>{@code throw InvalidInvestmentConditionsException:} 종목 코드 누락</li>
     *   <li>{@code throw InvalidInvestmentConditionsException:} 날짜 누락 또는 종료일보다 늦은 시작일</li>
     *   <li>{@code throw InvalidInvestmentConditionsException:} 종목 통화 기준 시작 투자금이 1 미만 또는 1억 초과</li>
     * </ul>
     */
    public InvestmentConditions toInvestmentConditions() {
        var selection = new StrategySelection(strategy, shortPeriod, longPeriod);
        return new InvestmentConditions(symbol, start, end, initialCash, selection);
    }
}
