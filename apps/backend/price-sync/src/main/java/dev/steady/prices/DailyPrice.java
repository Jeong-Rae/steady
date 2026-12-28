package dev.steady.prices;

import java.math.BigDecimal;
import java.time.LocalDate;

record DailyPrice(LocalDate date, BigDecimal open, BigDecimal high, BigDecimal low, BigDecimal close, long volume) {
    DailyPrice(LocalDate date, long open, long high, long low, long close, long volume) {
        this(date, BigDecimal.valueOf(open), BigDecimal.valueOf(high), BigDecimal.valueOf(low),
                BigDecimal.valueOf(close), volume);
    }

    DailyPrice {
        boolean weekend = date.getDayOfWeek().getValue() > 5;
        boolean invalidPriceRange = low.signum() <= 0 || low.compareTo(open.min(close)) > 0
                || high.compareTo(open.max(close)) < 0;
        if (weekend || invalidPriceRange || volume < 0) {
            throw new IllegalArgumentException("일봉 값이 잘못되었습니다. " + date);
        }
    }

    String csv() {
        return date + "," + open + "," + high + "," + low + "," + close + "," + volume;
    }
}
