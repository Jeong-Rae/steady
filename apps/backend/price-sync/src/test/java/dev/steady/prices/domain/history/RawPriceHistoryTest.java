package dev.steady.prices.domain.history;

import static org.assertj.core.api.Assertions.assertThat;

import dev.steady.prices.domain.price.DailyPrice;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.Test;

class RawPriceHistoryTest {
    @Test
    void 최근_14일을_다시_받으면_응답에서_빠진_거래일과_10년이_지난_일봉을_제거한다() {
        var end = LocalDate.of(2024, 4, 25);
        var expired = price(end.minusYears(10).minusDays(1));
        var oldest = price(end.minusYears(10));
        var omitted = price(end.minusDays(14));
        var latest = price(end);
        var history = RawPriceHistory.restore(List.of(expired, oldest, omitted, latest));


        history.replaceRecent(end, List.of(latest));


        assertThat(history.dailyPrices()).containsExactly(oldest, latest);
    }

    private static DailyPrice price(LocalDate date) {
        return new DailyPrice(date, 10, 12, 9, 11, 500);
    }
}
