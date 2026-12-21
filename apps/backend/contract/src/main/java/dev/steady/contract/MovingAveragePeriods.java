package dev.steady.contract;

public record MovingAveragePeriods(int shortPeriod, int longPeriod) {
    public MovingAveragePeriods {
        boolean isShortPeriodPositive = shortPeriod > 0;
        boolean isLongerPeriod = longPeriod > shortPeriod;
        boolean isValid = isShortPeriodPositive && isLongerPeriod;

        if (!isValid) {
            throw new InvalidBacktestException("이동평균 기간을 확인하세요.");
        }
    }
}
