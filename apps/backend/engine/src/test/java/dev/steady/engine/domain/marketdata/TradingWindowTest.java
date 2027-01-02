package dev.steady.engine.domain.marketdata;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import dev.steady.engine.domain.backtest.InvestmentConditions;
import dev.steady.engine.domain.backtest.RecurringContribution.Frequency;
import dev.steady.engine.domain.backtest.RecurringContribution;
import dev.steady.engine.domain.portfolio.Fill;
import dev.steady.engine.domain.portfolio.Portfolio;
import dev.steady.engine.domain.shared.Candle;
import dev.steady.engine.domain.shared.Instrument;
import dev.steady.engine.domain.shared.money.Currency;
import dev.steady.engine.domain.shared.money.Won;
import dev.steady.engine.domain.strategy.BuyAndHold;
import dev.steady.engine.domain.strategy.MovingAveragePeriods;
import dev.steady.engine.domain.strategy.StrategySelection;
import dev.steady.engine.domain.strategy.TradeSignal;
import dev.steady.engine.domain.strategy.TradingStrategy;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;

@DisplayName("거래 구간 재생")
class TradingWindowTest {
    private static final ClosingRate RATE = new ClosingRate(LocalDate.of(2024, 4, 25), BigDecimal.valueOf(1375));
    private static final Instrument SAMSUNG = Instrument.listed("005930", "삼성전자", Currency.KRW);

    @ParameterizedTest
    @EnumSource(value = Frequency.class, names = {"WEEKLY", "MONTHLY"})
    void 월요일인_1일이_휴장일이면_화요일_종가에_한_번만_매수한다(Frequency frequency) {
        var monday = LocalDate.of(2024, 1, 1);
        var tuesday = monday.plusDays(1);
        var prices = PriceHistory.of(List.of(
                new Candle(monday.minusDays(3), 10, 10, 10, 10, 100),
                new Candle(tuesday, 10, 12, 10, 12, 100),
                new Candle(tuesday.plusDays(1), 12, 12, 12, 12, 100)));
        var request = new InvestmentConditions("005930", monday, tuesday.plusDays(1), 0, StrategySelection.buyAndHold(),
                new RecurringContribution(25, frequency));
        var account = Portfolio.open(SAMSUNG, 0);


        prices.windowFor(request).replay(new BuyAndHold(), account, request);


        var result = account.result(RATE);
        assertThat(result.fills()).containsExactly(new Fill(tuesday, Fill.Side.BUY, new Won(12), 2));
        assertThat(result.series().getLast().cash()).isEqualTo(new Won(1));
        assertThat(result.finalEquity()).isEqualTo(new Won(25));
    }

    @Test
    void 매일_납입할_때_휴장일은_건너뛰고_잔액을_합쳐_추가_매수한다() {
        var friday = LocalDate.of(2024, 4, 26);
        var monday = friday.plusDays(3);
        var prices = PriceHistory.of(List.of(
                new Candle(friday, 10, 12, 10, 12, 100),
                new Candle(monday, 12, 12, 9, 9, 100)));
        var request = new InvestmentConditions("005930", friday, monday, 0, StrategySelection.buyAndHold(),
                new RecurringContribution(15, Frequency.DAILY));
        var account = Portfolio.open(SAMSUNG, 0);


        prices.windowFor(request).replay(new BuyAndHold(), account, request);


        var result = account.result(RATE);
        assertThat(result.fills()).containsExactly(new Fill(friday, Fill.Side.BUY, new Won(12), 1),
                new Fill(monday, Fill.Side.BUY, new Won(9), 2));
        assertThat(result.series().getLast().totalContributed()).isEqualTo(30);
        assertThat(result.finalEquity()).isEqualTo(new Won(27));
        assertThat(result.cumulativeReturn()).isEqualTo(-0.1);
        assertThat(result.maxDrawdown()).isEqualTo(0.2);
    }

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
        var request = new InvestmentConditions("005930", firstDay, secondDay, 100, StrategySelection.buyAndHold());
        TradingStrategy strategy = tradingDay -> tradingDay == 1 ? TradeSignal.BUY : TradeSignal.HOLD;


        window.replay(strategy, portfolio, request);


        var result = portfolio.result(RATE);
        assertThat(result.fills()).containsExactly(new Fill(secondDay, Fill.Side.BUY, new Won(9), 11));
        assertThat(result.finalEquity()).isEqualTo(new Won(122));
    }
}
