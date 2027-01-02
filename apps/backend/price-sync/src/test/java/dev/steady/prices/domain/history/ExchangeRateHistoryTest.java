package dev.steady.prices.domain.history;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Map;
import org.junit.jupiter.api.Test;

class ExchangeRateHistoryTest {
    @Test
    void 보관할_환율이_없으면_최초_거래일_14일_전부터_수집한다() {
        var first = LocalDate.of(2024, 4, 25);
        var history = ExchangeRateHistory.restore(Map.of(first.minusDays(15), BigDecimal.valueOf(1300)));


        var from = history.prepareRefresh(first);


        assertThat(from).isEqualTo(first.minusDays(14));
        assertThat(history.isEmpty()).isTrue();
    }

    @Test
    void 최초_거래일_14일_전_환율을_보존하고_마지막_기준일에서_14일을_거슬러_수집한다() {
        var first = LocalDate.of(2024, 4, 25);
        var last = first.plusDays(30);
        var stored = Map.of(first.minusDays(14), BigDecimal.valueOf(1300), last, BigDecimal.valueOf(1350));
        var history = ExchangeRateHistory.restore(stored);


        var from = history.prepareRefresh(first);


        assertThat(from).isEqualTo(last.minusDays(14));
        assertThat(history.closingRates()).isEqualTo(stored);
    }
}
