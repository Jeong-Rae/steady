package dev.steady.engine.domain;

import dev.steady.engine.domain.Fill.Side;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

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

    @Test
    void 둘째_날에만_매수하는_전략도_같은_시가_체결과_종가_평가를_사용한다() {
        var first = new Candle(start, 10, 12, 10, 12, 100);
        var second = new Candle(start.plusDays(1), 9, 11, 9, 11, 100);
        var window = new TradingWindow(List.of(first, second), 0);
        var portfolio = new Portfolio("005930", new Won(100));
        TradingStrategy strategy = index -> index == 1 ? TradeSignal.BUY : TradeSignal.HOLD;


        window.replay(strategy, portfolio);


        var result = portfolio.result();
        assertThat(result.fills()).containsExactly(new Fill(second.date(), Side.BUY, 9, 11));
        assertThat(result.finalEquity()).isEqualTo(122);
    }

    @ParameterizedTest
    @CsvSource({"2649999,0", "2650000,50", "2650001,50", "5299999,50", "5300000,100"})
    void 분할_전에는_당시_한_주에_해당하는_50주씩만_매수한다(long cash, long expectedShares) {
        var portfolio = new Portfolio("005930", new Won(cash));
        var day = new Candle(LocalDate.of(2018, 4, 27), 53_000, 53_000, 53_000, 53_000, 500, 50);


        portfolio.tradeDay(day, TradeSignal.BUY);


        var result = portfolio.result();
        assertThat(result.fills().stream().mapToLong(Fill::quantity).sum()).isEqualTo(expectedShares);
        assertThat(result.finalEquity()).isEqualTo(cash);
    }

    @Test
    void 분할_첫날에는_수량을_다시_늘리지_않고_전량을_매도한다() {
        var portfolio = new Portfolio("005930", new Won(2_700_000));
        var before = new Candle(LocalDate.of(2018, 4, 27), 53_000, 53_000, 53_000, 53_000, 500, 50);
        var after = new Candle(LocalDate.of(2018, 5, 4), 53_000, 53_900, 51_800, 51_900, 500);
        portfolio.tradeDay(before, TradeSignal.BUY);


        portfolio.tradeDay(after, TradeSignal.SELL);


        assertThat(portfolio.result().fills()).containsExactly(
                new Fill(before.date(), Side.BUY, 53_000, 50), new Fill(after.date(), Side.SELL, 53_000, 50));
        assertThat(portfolio.result().finalEquity()).isEqualTo(2_700_000);
    }
}
