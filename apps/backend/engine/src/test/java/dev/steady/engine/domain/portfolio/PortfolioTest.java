package dev.steady.engine.domain.portfolio;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

import dev.steady.engine.domain.portfolio.Fill.Side;
import dev.steady.engine.domain.shared.Candle;
import dev.steady.engine.domain.shared.Won;
import dev.steady.engine.domain.strategy.TradeSignal;
import java.time.LocalDate;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("투자자의 원화 계좌")
class PortfolioTest {
    private final LocalDate start = LocalDate.of(2024, 4, 25);

    @Test
    void 투자자가_전량을_팔면_잔여_현금과_매도_대금을_합산한다() {
        var investor = new Portfolio("005930", new Won(105));
        var entry = new Candle(start, 10, 12, 10, 12, 100);
        var exit = new Candle(start.plusDays(1), 9, 11, 9, 11, 100);
        investor.tradeDay(entry, TradeSignal.BUY);


        investor.tradeDay(exit, TradeSignal.SELL);


        var result = investor.result();
        assertThat(result.fills()).containsExactly(new Fill(start, Side.BUY, 10, 10),
                new Fill(exit.date(), Side.SELL, 9, 10));
        assertThat(result.finalEquity()).isEqualTo(95);
        assertThat(result.maxDrawdown()).isEqualTo(30.0 / 125);
        assertThat(result.cumulativeReturn()).isEqualTo(-10.0 / 105);
    }

    @Test
    void 한_주를_살_돈이_부족하면_현금을_유지한다() {
        var investor = new Portfolio("005930", new Won(9));
        var day = new Candle(start, 10, 12, 10, 12, 100);


        investor.tradeDay(day, TradeSignal.BUY);


        var result = investor.result();
        assertThat(result.fills()).isEmpty();
        assertThat(result.finalEquity()).isEqualTo(9);
    }

    @Test
    void 같은_거래일을_다시_처리하면_첫_평가를_보존한다() {
        var portfolio = new Portfolio("005930", new Won(105));
        var day = new Candle(start, 10, 12, 10, 12, 100);
        portfolio.tradeDay(day, TradeSignal.BUY);
        var first = portfolio.result();


        assertThatIllegalArgumentException().isThrownBy(() -> portfolio.tradeDay(day, TradeSignal.SELL));


        assertThat(portfolio.result()).isEqualTo(first);
    }
}
