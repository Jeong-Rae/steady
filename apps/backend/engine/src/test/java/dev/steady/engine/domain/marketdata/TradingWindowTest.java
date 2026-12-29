package dev.steady.engine.domain.marketdata;

import static org.assertj.core.api.Assertions.assertThat;

import dev.steady.engine.domain.portfolio.Fill;
import dev.steady.engine.domain.portfolio.Portfolio;
import dev.steady.engine.domain.shared.Candle;
import dev.steady.engine.domain.shared.Instrument;
import dev.steady.engine.domain.shared.Money;
import dev.steady.engine.domain.strategy.TradeSignal;
import dev.steady.engine.domain.strategy.TradingStrategy;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("거래 구간 재생")
class TradingWindowTest {
    @Test
    void 둘째_거래일에_매수_신호가_나오면_그날_시가에_체결한다() {
        var firstDay = LocalDate.of(2024, 4, 25);
        var secondDay = firstDay.plusDays(1);
        var first = new Candle(firstDay, 10, 12, 10, 12, 100);
        var second = new Candle(secondDay, 9, 11, 9, 11, 100);
        var window = new TradingWindow(List.of(first, second), 0);
        var portfolio = new Portfolio(Instrument.SAMSUNG, new Money(100));
        TradingStrategy strategy = tradingDay -> tradingDay == 1 ? TradeSignal.BUY : TradeSignal.HOLD;


        window.replay(strategy, portfolio);


        var result = portfolio.result();
        assertThat(result.fills()).containsExactly(new Fill(secondDay, Fill.Side.BUY, BigDecimal.valueOf(9), 11));
        assertThat(result.finalEquity()).isEqualByComparingTo(BigDecimal.valueOf(122));
    }
}
