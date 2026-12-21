package dev.steady.contract;

import java.time.LocalDate;

public record BacktestRequest(String symbol, Strategy strategy, LocalDate start, LocalDate end,
                              long initialCash, Integer shortPeriod, Integer longPeriod) {
    public BacktestRequest {
        if (strategy == null) {
            throw new InvalidBacktestException("투자 전략을 선택하세요.");
        }

        switch (strategy) {
            case BUY_AND_HOLD -> requireNoMovingAveragePeriods(shortPeriod, longPeriod);
            case SMA_CROSSOVER -> requireMovingAveragePeriods(shortPeriod, longPeriod);
        }
    }

    public static BacktestRequest buyAndHold(Backtest backtest) {
        return new BacktestRequest(backtest.symbol(), Strategy.BUY_AND_HOLD, backtest.start(),
                backtest.end(), backtest.initialCash(), null, null);
    }

    public static BacktestRequest smaCrossover(Backtest backtest, MovingAveragePeriods periods) {
        return new BacktestRequest(backtest.symbol(), Strategy.SMA_CROSSOVER, backtest.start(),
                backtest.end(), backtest.initialCash(), periods.shortPeriod(), periods.longPeriod());
    }

    /**
     * 종목과 기간, 초기 투자금을 검증해 백테스트 조건을 반환합니다.
     *
     * <ul>
     *   <li>{@code throw InvalidBacktestException:} 지원하지 않는 종목</li>
     *   <li>{@code throw InvalidBacktestException:} 시작일이나 종료일 누락</li>
     *   <li>{@code throw InvalidBacktestException:} 종료일보다 늦은 시작일</li>
     *   <li>{@code throw InvalidBacktestException:} 초기 투자금이 1원 미만 또는 1조 원 초과</li>
     * </ul>
     */
    public Backtest toBacktest() {
        return new Backtest(symbol, start, end, initialCash);
    }

    /**
     * 이동평균 교차 전략의 단기·장기 기간을 반환합니다.
     *
     * <ul>
     *   <li>{@code throw IllegalStateException:} 보유 전략 요청</li>
     *   <li>{@code throw InvalidBacktestException:} 단기 기간이 1일 미만</li>
     *   <li>{@code throw InvalidBacktestException:} 장기 기간이 단기 기간 이하</li>
     * </ul>
     */
    public MovingAveragePeriods toMovingAveragePeriods() {
        if (strategy == Strategy.BUY_AND_HOLD) {
            throw new IllegalStateException("보유 전략에는 이동평균 기간이 없습니다.");
        }

        return new MovingAveragePeriods(shortPeriod, longPeriod);
    }

    private static void requireNoMovingAveragePeriods(Integer shortPeriod, Integer longPeriod) {
        boolean hasMovingAveragePeriods = shortPeriod != null || longPeriod != null;

        if (hasMovingAveragePeriods) {
            throw new InvalidBacktestException("이동평균 기간은 교차 전략에만 사용할 수 있습니다.");
        }
    }

    private static void requireMovingAveragePeriods(Integer shortPeriod, Integer longPeriod) {
        boolean hasMissingPeriod = shortPeriod == null || longPeriod == null;

        if (hasMissingPeriod) {
            throw new InvalidBacktestException("이동평균 기간을 확인하세요.");
        }
    }

    public enum Strategy {
        BUY_AND_HOLD,
        SMA_CROSSOVER
    }
}
