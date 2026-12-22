package dev.steady.engine.domain;

public record MovingAveragePeriods(int shortPeriod, int longPeriod) {
    public MovingAveragePeriods {
        validate(shortPeriod, longPeriod);
    }

    static void validate(int shortPeriod, int longPeriod) {
        boolean isShortPeriodPositive = shortPeriod > 0;
        boolean isLongerPeriod = longPeriod > shortPeriod;
        boolean isValid = isShortPeriodPositive && isLongerPeriod;

        if (!isValid) {
            throw new InvalidBacktestException("이동평균 기간을 확인하세요.");
        }
    }
}
