package dev.steady.engine.application.simulation;

import static org.assertj.core.api.Assertions.assertThat;

import dev.steady.engine.application.port.in.CalculateInvestmentResultUsecase;
import dev.steady.engine.domain.backtest.InvestmentConditions;
import dev.steady.engine.domain.backtest.RecurringContribution;
import dev.steady.engine.domain.marketdata.UnavailableTradingPeriodException.Reason;
import dev.steady.engine.domain.portfolio.Fill;
import dev.steady.engine.domain.shared.money.Currency;
import dev.steady.engine.domain.shared.money.Dollar;
import dev.steady.engine.domain.shared.money.Won;
import dev.steady.engine.domain.strategy.StrategySelection;
import java.io.IOException;
import java.math.BigDecimal;
import java.time.LocalDate;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.io.ClassPathResource;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.NONE)
@DisplayName("일봉으로 투자 결과 계산")
class SimulationAcceptanceTest {
    private static final LocalDate FIRST_TRADING_DAY = LocalDate.of(2024, 4, 25);

    @Autowired
    private CalculateInvestmentResultUsecase calculations;

    @DynamicPropertySource
    static void useDailyPricesFixture(DynamicPropertyRegistry properties) throws IOException {
        var csv = new ClassPathResource("simulation/005930.csv").getFile();
        properties.add("prices.adjusted-directory", csv::getParent);
    }

    @Test
    void 종료일이_주말이면_마지막_거래일까지_공시된_최근_종가를_적용한다() {
        var request = new InvestmentConditions("005930", FIRST_TRADING_DAY, LocalDate.of(2024, 4, 28),
                1, StrategySelection.buyAndHold(), null, Currency.USD);


        var result = calculations.calculate(request);


        assertThat(result.closingRate().date()).isEqualTo(FIRST_TRADING_DAY);
        assertThat(result.closingRate().wonPerDollar()).isEqualByComparingTo("1000");
        assertThat(result.fills().getFirst().quantity()).isEqualTo(100);
    }

    @Test
    void 마지막_거래일의_환율로_첫날_매수_수량을_계산한다() {
        var request = new InvestmentConditions("005930", FIRST_TRADING_DAY, LocalDate.of(2024, 4, 29),
                1, StrategySelection.buyAndHold(), null, Currency.USD);


        var result = calculations.calculate(request);


        assertThat(result.closingRate().date()).isEqualTo(request.end());
        assertThat(result.closingRate().wonPerDollar()).isEqualByComparingTo("1300");
        // 10원을 달러로 환산한 체결가로 130주를 사려면 1.000000001달러가 필요합니다.
        assertThat(result.fills().getFirst().price()).isEqualTo(new Dollar(new BigDecimal("0.0076923077")));
        assertThat(result.fills().getFirst().quantity()).isEqualTo(129);
    }

    @Test
    void 미국_종목에_원화로_매월_납입하면_원화_종가로_매수한다() {
        var investor = new Investor(calculations);
        var start = LocalDate.of(2016, 12, 29);
        var end = start.plusYears(10);
        var request = new InvestmentConditions("QQQ", start, end, 0, StrategySelection.buyAndHold(),
                new RecurringContribution(3000, RecurringContribution.Frequency.MONTHLY),
                Currency.KRW);


        investor.canInvestContributions(request, new Fill(end, Fill.Side.BUY, new Won(302123), 1),
                360000, new Won(57877));
    }

    @Test
    void 국내_종목에_달러로_납입하면_달러_종가로_매수한다() {
        var investor = new Investor(calculations);
        var request = new InvestmentConditions("005930", FIRST_TRADING_DAY, FIRST_TRADING_DAY, 0,
                StrategySelection.buyAndHold(), new RecurringContribution(1, RecurringContribution.Frequency.DAILY),
                Currency.USD);


        investor.canInvestContributions(request, new Fill(FIRST_TRADING_DAY, Fill.Side.BUY,
                new Dollar(new BigDecimal("0.012")), 83), 1, new Dollar(new BigDecimal("0.004")));
    }

    @Test
    void 투자자는_첫날_시가로_매수하고_종가로_평가한다() {
        var investor = new Investor(calculations);
        var request = new InvestmentConditions("005930", FIRST_TRADING_DAY, FIRST_TRADING_DAY, 20,
                StrategySelection.buyAndHold());


        investor.canCalculateInvestmentResult(request, new Fill(FIRST_TRADING_DAY, Fill.Side.BUY, new Won(10), 2), 24);
    }

    @Test
    void 주간_투자는_시작일이_목요일이면_다음_월요일_종가부터_매수한다() {
        var investor = new Investor(calculations);
        var monday = LocalDate.of(2024, 4, 29);
        var request = new InvestmentConditions("005930", FIRST_TRADING_DAY, monday.plusDays(1), 0,
                StrategySelection.buyAndHold(), new RecurringContribution(22, RecurringContribution.Frequency.WEEKLY));


        investor.canCalculateInvestmentResult(request, new Fill(monday, Fill.Side.BUY, new Won(11), 2), 26);
    }

    @Test
    void 교차_전략은_전날까지_쌓인_현금만_시가에_사용한다() {
        var investor = new Investor(calculations);
        var crossover = LocalDate.of(2024, 4, 29);
        var nextDay = crossover.plusDays(1);
        var request = new InvestmentConditions("005930", crossover, nextDay, 0,
                StrategySelection.smaCrossover(1, 2), new RecurringContribution(25, RecurringContribution.Frequency.DAILY));


        investor.canCalculateInvestmentResult(request, new Fill(nextDay, Fill.Side.BUY, new Won(10), 2), 56);
    }

    @Test
    void 저장소에_없는_종목은_거래할_수_없다() {
        var investor = new Investor(calculations);
        var request = new InvestmentConditions("UNKNOWN", FIRST_TRADING_DAY, FIRST_TRADING_DAY, 20,
                StrategySelection.buyAndHold());


        investor.cannotInvestInUnknownInstrument(request);
    }

    @Test
    void 선행_일봉이_부족하면_교차_전략을_거부한다() {
        var investor = new Investor(calculations);
        var request = new InvestmentConditions("005930", FIRST_TRADING_DAY, FIRST_TRADING_DAY, 20,
                StrategySelection.smaCrossover(5, 20));


        investor.cannotCalculateInvestmentResult(request, Reason.INSUFFICIENT_WARMUP);
    }

    @Test
    void 이동평균이_상향_교차하면_다음_거래일_시가에_매수한다() {
        var investor = new Investor(calculations);
        var crossover = LocalDate.of(2024, 4, 29);
        var nextDay = LocalDate.of(2024, 4, 30);
        var request = new InvestmentConditions("005930", crossover, nextDay, 25, StrategySelection.smaCrossover(1, 2));


        investor.canCalculateInvestmentResult(request, new Fill(nextDay, Fill.Side.BUY, new Won(10), 2), 31);
    }

    @ParameterizedTest
    @CsvSource({"AAPL,16,4868.1744", "QQQ,4,1229.0536", "SPY,2,654.4668"})
    void 미국_종목은_당시_주문_단위로_매수하고_10년_뒤_달러로_평가한다(
            String symbol, long shares, BigDecimal finalEquity) {
        var investor = new Investor(calculations);
        var start = LocalDate.of(2016, 12, 29);
        var request = new InvestmentConditions(symbol, start, start.plusYears(10), 500, StrategySelection.buyAndHold());


        investor.canInvestInUsMarket(request, shares, finalEquity);
    }
}
