package dev.steady.prices.domain.history;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

import dev.steady.prices.domain.price.DailyPrice;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("수집한 일봉 이력")
class DailyPriceHistoryTest {
    private final LocalDate start = LocalDate.of(2024, 4, 25);
    private final DailyPrice first = new DailyPrice(start, 10, 12, 9, 11, 500);

    @Test
    void 조회_시작일의_일봉을_교체하고_그_이전_이력을_보존한다() {
        var older = new DailyPrice(start.minusDays(1), 9, 10, 8, 9, 100);
        var previous = new DailyPrice(start, 10, 12, 9, 10, 400);
        var history = DailyPriceHistory.collectBetween(start, start);
        history.add(first);


        var merged = history.mergeWith(List.of(older, previous));


        assertThat(merged).containsExactly(older, first);
    }

    @Test
    void 같은_거래일을_다시_추가하면_거부하고_먼저_수집한_일봉을_보존한다() {
        var history = DailyPriceHistory.collectBetween(start, start);
        history.add(first);
        var duplicate = new DailyPrice(start, 10, 12, 9, 12, 600);


        assertThatIllegalArgumentException().isThrownBy(() -> history.add(duplicate));


        assertThat(history.mergeWith(List.of())).containsExactly(first);
    }
}
