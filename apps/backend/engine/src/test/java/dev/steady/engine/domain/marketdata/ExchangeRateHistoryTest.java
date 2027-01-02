package dev.steady.engine.domain.marketdata;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class ExchangeRateHistoryTest {
    private static final LocalDate DAY = LocalDate.of(2024, 4, 25);
    private static final ClosingRate RATE = new ClosingRate(DAY, BigDecimal.valueOf(1375));

    @Test
    void 거래일_이후의_환율을_제외하고_14일_전까지의_가장_최근_종가를_사용한다() {
        var previous = new ClosingRate(DAY.minusDays(1), BigDecimal.valueOf(1350));
        var future = new ClosingRate(DAY.plusDays(15), BigDecimal.valueOf(1400));
        var history = ExchangeRateHistory.of(List.of(future, RATE, previous));


        var rate = history.closeOnOrBefore(DAY.plusDays(14));


        assertThat(rate).isEqualTo(RATE);
    }

    @ParameterizedTest
    @ValueSource(ints = {-1, 15})
    void 미래_환율이나_15일_전_환율만_있으면_거래_기간을_거부한다(int days) {
        var history = ExchangeRateHistory.of(List.of(RATE));


        assertThatExceptionOfType(UnavailableTradingPeriodException.class)
                .isThrownBy(() -> history.closeOnOrBefore(DAY.plusDays(days)))
                .extracting(UnavailableTradingPeriodException::reason)
                .isEqualTo(UnavailableTradingPeriodException.Reason.OUTSIDE_HISTORY);
    }

    @Test
    void 같은_날의_종가가_두_개면_거부한다() {
        var another = new ClosingRate(DAY, BigDecimal.valueOf(1380));


        assertThatIllegalArgumentException().isThrownBy(() -> ExchangeRateHistory.of(List.of(RATE, another)))
                .withMessageContaining(DAY.toString());
    }
}
