package dev.steady.engine.domain;

import dev.steady.contract.Result.Candle;
import dev.steady.contract.Result.Fill;
import dev.steady.contract.Result.Side;
import java.time.LocalDate;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

@DisplayName("투자자의 원화 계좌")
class PortfolioTest {
    private final LocalDate start = LocalDate.of(2024, 4, 25);

    @Test
    void 투자자가_전량을_팔면_잔여_현금과_매도_대금을_합산한다() {
        var investor = new Portfolio(105);
        var entry = new Candle(start, 10, 12, 10, 12, 100);
        var exit = new Candle(start.plusDays(1), 9, 11, 9, 11, 100);
        investor.buy(entry);
        investor.markClose(entry);


        investor.sell(exit);
        investor.markClose(exit);


        var result = investor.result("005930");
        assertThat(result.fills()).containsExactly(new Fill(start, Side.BUY, 10, 10),
                new Fill(exit.date(), Side.SELL, 9, 10));
        assertThat(result.finalEquity()).isEqualTo(95);
        assertThat(result.maxDrawdown()).isEqualTo(30.0 / 125);
        assertThat(result.cumulativeReturn()).isEqualTo(-10.0 / 105);
    }

    @Test
    void 한_주를_살_돈이_부족하면_현금을_유지한다() {
        var investor = new Portfolio(9);
        var day = new Candle(start, 10, 12, 10, 12, 100);


        investor.buy(day);
        investor.markClose(day);


        assertThat(investor.result("005930").fills()).isEmpty();
        assertThat(investor.result("005930").finalEquity()).isEqualTo(9);
    }
}
