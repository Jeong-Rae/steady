package dev.steady.app.backtest.domain;

public enum Strategy {
    BUY_AND_HOLD,
    SMA_CROSSOVER {
        @Override
        void validate(Integer shortPeriod, Integer longPeriod) {
            boolean hasMissingPeriod = shortPeriod == null || longPeriod == null;
            if (hasMissingPeriod) {
                throw new InvalidBacktestException("단기와 장기 이동평균 기간을 지정하세요.");
            }

            if (shortPeriod <= 0 || longPeriod <= shortPeriod) {
                throw new InvalidBacktestException("이동평균 기간을 확인하세요.");
            }
        }
    };

    void validate(Integer shortPeriod, Integer longPeriod) {
        boolean hasMovingAveragePeriods = shortPeriod != null || longPeriod != null;
        if (hasMovingAveragePeriods) {
            throw new InvalidBacktestException("이동평균 기간은 교차 전략에만 사용할 수 있습니다.");
        }
    }
}
