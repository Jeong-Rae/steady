package dev.steady.engine.adapter.in.web;

import dev.steady.engine.domain.Backtest;
import dev.steady.engine.domain.Strategy;
import dev.steady.engine.domain.StrategySelection;

import java.time.LocalDate;

record BacktestRequest(String symbol, Strategy strategy, LocalDate start, LocalDate end,
                              long initialCash, Integer shortPeriod, Integer longPeriod) {
    /**
     * 요청을 검증하고 전략과 투자 조건을 반환합니다.
     *
     * <ul>
     *   <li>{@code throw InvalidBacktestException:} 전략 누락 또는 전략과 맞지 않는 이동평균 기간</li>
     *   <li>{@code throw InvalidBacktestException:} 지원하지 않는 종목</li>
     *   <li>{@code throw InvalidBacktestException:} 날짜 누락 또는 종료일보다 늦은 시작일</li>
     *   <li>{@code throw InvalidBacktestException:} 초기 투자금이 1원 미만 또는 1억 원 초과</li>
     * </ul>
     */
    public Backtest toBacktest() {
        var selection = new StrategySelection(strategy, shortPeriod, longPeriod);
        return new Backtest(symbol, start, end, initialCash, selection);
    }
}
