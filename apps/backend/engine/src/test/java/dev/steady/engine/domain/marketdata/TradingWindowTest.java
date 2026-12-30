package dev.steady.engine.domain.marketdata;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import dev.steady.engine.domain.portfolio.Fill;
import dev.steady.engine.domain.portfolio.Portfolio;
import dev.steady.engine.domain.shared.Candle;
import dev.steady.engine.domain.shared.Instrument;
import dev.steady.engine.domain.shared.money.Currency;
import dev.steady.engine.domain.shared.money.Won;
import dev.steady.engine.domain.strategy.MovingAveragePeriods;
import dev.steady.engine.domain.strategy.TradeSignal;
import dev.steady.engine.domain.strategy.TradingStrategy;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("거래 구간 재생")
class TradingWindowTest {
    private static final Instrument SAMSUNG = new Instrument("005930", "삼성전자", Currency.KRW);

    @Test
    void 휴장일이_있어도_필요한_일봉을_확보하는_첫_날짜를_안내한다() {
        var thursday = LocalDate.of(2024, 4, 25);
        var friday = thursday.plusDays(1);
        var monday = friday.plusDays(3);
        var window = new TradingWindow(List.of(
                new Candle(thursday, 10, 12, 10, 12, 100),
                new Candle(friday, 10, 12, 10, 12, 100),
                new Candle(monday, 10, 12, 10, 12, 100)), 1);


        assertThatExceptionOfType(UnavailableTradingPeriodException.class)
                .isThrownBy(() -> window.requireWarmup(new MovingAveragePeriods(1, 2)))
                .satisfies(error -> assertThat(error.warmup())
                        .isEqualTo(new UnavailableTradingPeriodException.Warmup(1, friday.plusDays(1))));
    }

    @Test
    void 둘째_거래일에_매수_신호가_나오면_그날_시가에_체결한다() {
        var firstDay = LocalDate.of(2024, 4, 25);
        var secondDay = firstDay.plusDays(1);
        var first = new Candle(firstDay, 10, 12, 10, 12, 100);
        var second = new Candle(secondDay, 9, 11, 9, 11, 100);
        var window = new TradingWindow(List.of(first, second), 0);
        var portfolio = Portfolio.open(SAMSUNG, 100);
        TradingStrategy strategy = tradingDay -> tradingDay == 1 ? TradeSignal.BUY : TradeSignal.HOLD;


        window.replay(strategy, portfolio);


        var result = portfolio.result();
        assertThat(result.fills()).containsExactly(new Fill(secondDay, Fill.Side.BUY, new Won(9), 11));
        assertThat(result.finalEquity().amount()).isEqualByComparingTo(BigDecimal.valueOf(122));
    }
}
