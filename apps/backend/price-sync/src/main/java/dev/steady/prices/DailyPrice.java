package dev.steady.prices;

import java.time.LocalDate;

record DailyPrice(LocalDate date, long open, long high, long low, long close, long volume) {
    DailyPrice {
        boolean weekend = date.getDayOfWeek().getValue() > 5;
        boolean invalidPriceRange = low <= 0 || low > Math.min(open, close) || high < Math.max(open, close);
        if (weekend || invalidPriceRange || volume < 0) {
            throw new IllegalArgumentException("일봉 값이 잘못되었습니다. " + date);
        }
    }

    String csv() {
        return date + "," + open + "," + high + "," + low + "," + close + "," + volume;
    }
}
