package dev.steady.engine.domain.portfolio;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

import dev.steady.engine.domain.marketdata.ClosingRate;
import dev.steady.engine.domain.portfolio.Fill.Side;
import dev.steady.engine.domain.shared.Candle;
import dev.steady.engine.domain.shared.Instrument;
import dev.steady.engine.domain.shared.money.Currency;
import dev.steady.engine.domain.shared.money.Won;
import dev.steady.engine.domain.strategy.TradeSignal;
import java.math.BigDecimal;
import java.time.LocalDate;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

@DisplayName("투자자의 원화 계좌")
class PortfolioTest {
    private static final ClosingRate RATE = new ClosingRate(LocalDate.of(2024, 4, 25), BigDecimal.valueOf(1375));
    private static final Instrument SAMSUNG = Instrument.listed("005930", "삼성전자", Currency.KRW);

    private final LocalDate start = LocalDate.of(2024, 4, 25);

    @Test
    void 투자자가_전량을_팔면_잔여_현금과_매도_대금을_합산한다() {
        var investor = Portfolio.open(SAMSUNG, 105);
        var entry = new Candle(start, 10, 12, 10, 12, 100);
        var exit = new Candle(start.plusDays(1), 9, 11, 9, 11, 100);
        investor.tradeDay(entry, TradeSignal.BUY);


        investor.tradeDay(exit, TradeSignal.SELL);


        var result = investor.result(RATE);
        assertThat(result.fills()).containsExactly(new Fill(start, Side.BUY, new Won(10), 10),
                new Fill(exit.date(), Side.SELL, new Won(9), 10));
        assertThat(result.finalEquity()).isEqualTo(new Won(95));
        assertThat(result.maxDrawdown()).isEqualTo(30.0 / 125);
        assertThat(result.cumulativeReturn()).isEqualTo(-10.0 / 105);
    }

    @Test
    void 한_주를_살_돈이_부족하면_현금을_유지한다() {
        var investor = Portfolio.open(SAMSUNG, 9);
        var day = new Candle(start, 10, 12, 10, 12, 100);


        investor.tradeDay(day, TradeSignal.BUY);


        var result = investor.result(RATE);
        assertThat(result.fills()).isEmpty();
        assertThat(result.finalEquity()).isEqualTo(new Won(9));
    }

    @Test
    void 원화_종가에_소수점이_있으면_매수도_반영하지_않는다() {
        var portfolio = Portfolio.open(SAMSUNG, 100);
        var day = new Candle(start, BigDecimal.TEN, new BigDecimal("11"), BigDecimal.TEN,
                new BigDecimal("10.5"), 100, 1);
        var before = portfolio.result(RATE);


        assertThatExceptionOfType(ArithmeticException.class).isThrownBy(() -> portfolio.tradeDay(day, TradeSignal.BUY));


        assertThat(portfolio.result(RATE)).isEqualTo(before);
    }

    @Test
    void 같은_거래일을_다시_처리하면_첫_평가를_보존한다() {
        var portfolio = Portfolio.open(SAMSUNG, 105);
        var day = new Candle(start, 10, 12, 10, 12, 100);
        portfolio.tradeDay(day, TradeSignal.BUY);
        var first = portfolio.result(RATE);


        assertThatIllegalArgumentException().isThrownBy(() -> portfolio.tradeDay(day, TradeSignal.SELL));


        assertThat(portfolio.result(RATE)).isEqualTo(first);
    }

    @ParameterizedTest
    @CsvSource({"2649999,0", "2650000,50", "2650001,50", "5299999,50", "5300000,100"})
    void 분할_전에는_당시_한_주에_해당하는_50주씩만_매수한다(long cash, long expectedShares) {
        var portfolio = Portfolio.open(SAMSUNG, cash);
        var day = new Candle(LocalDate.of(2018, 4, 27), 53_000, 53_000, 53_000, 53_000, 500, 50);


        portfolio.tradeDay(day, TradeSignal.BUY);


        var result = portfolio.result(RATE);
        assertThat(result.fills().stream().mapToLong(Fill::quantity).sum()).isEqualTo(expectedShares);
        assertThat(result.finalEquity()).isEqualTo(new Won(cash));
    }

    @Test
    void 분할_첫날에는_수량을_다시_늘리지_않고_전량을_매도한다() {
        var portfolio = Portfolio.open(SAMSUNG, 2_700_000);
        var before = new Candle(LocalDate.of(2018, 4, 27), 53_000, 53_000, 53_000, 53_000, 500, 50);
        var after = new Candle(LocalDate.of(2018, 5, 4), 53_000, 53_900, 51_800, 51_900, 500);
        portfolio.tradeDay(before, TradeSignal.BUY);


        portfolio.tradeDay(after, TradeSignal.SELL);


        assertThat(portfolio.result(RATE).fills()).containsExactly(
                new Fill(before.date(), Side.BUY, new Won(53_000), 50), new Fill(after.date(), Side.SELL, new Won(53_000), 50));
        assertThat(portfolio.result(RATE).finalEquity()).isEqualTo(new Won(2_700_000));
    }
}
