package dev.steady.app.backtest.adapter.http;

import dev.steady.app.backtest.domain.Backtest;
import dev.steady.app.backtest.domain.Strategy;
import dev.steady.app.backtest.domain.StrategySelection;

import java.time.LocalDate;

public record BacktestRequest(String symbol, Strategy strategy, LocalDate start, LocalDate end,
                              long initialCash, Integer shortPeriod, Integer longPeriod) {
    public static BacktestRequest from(Backtest backtest) {
        var selection = backtest.strategy();
        return new BacktestRequest(backtest.symbol(), selection.strategy(), backtest.start(), backtest.end(),
                backtest.initialCash(), selection.shortPeriod(), selection.longPeriod());
    }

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
