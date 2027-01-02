package dev.steady.prices.adapter.out.snapshot;

import dev.steady.prices.domain.price.DailyPrice;
import java.math.BigDecimal;
import java.time.LocalDate;

final class DailyPriceCsv {
    static final String HEADER = "date,open,high,low,close,volume";

    private DailyPriceCsv() {}

    static DailyPrice parse(String line) {
        var fields = line.split(",", -1);
        boolean hasExpectedColumns = fields.length == 6;
        if (!hasExpectedColumns) {
            throw new IllegalArgumentException("일봉 CSV 열 개수가 잘못되었습니다.");
        }
        return new DailyPrice(LocalDate.parse(fields[0]), new BigDecimal(fields[1]), new BigDecimal(fields[2]),
                new BigDecimal(fields[3]), new BigDecimal(fields[4]), Long.parseLong(fields[5]));
    }

    static String format(DailyPrice price) {
        return price.date() + "," + price.open() + "," + price.high() + "," + price.low() + ","
                + price.close() + "," + price.volume();
    }
}
