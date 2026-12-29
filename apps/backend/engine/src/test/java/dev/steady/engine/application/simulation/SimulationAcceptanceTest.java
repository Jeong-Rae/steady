package dev.steady.engine.application.simulation;

import dev.steady.engine.application.port.in.RunSimulationUsecase;
import dev.steady.engine.domain.backtest.Backtest;
import dev.steady.engine.domain.marketdata.UnavailableTradingPeriodException.Reason;
import dev.steady.engine.domain.portfolio.Fill;
import dev.steady.engine.domain.strategy.StrategySelection;
import java.io.IOException;
import java.time.LocalDate;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.io.ClassPathResource;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.NONE)
@DisplayName("일봉으로 백테스트 실행")
class SimulationAcceptanceTest {
    private static final LocalDate FIRST_TRADING_DAY = LocalDate.of(2024, 4, 25);

    @Autowired
    private RunSimulationUsecase simulations;

    @DynamicPropertySource
    static void useDailyPricesFixture(DynamicPropertyRegistry properties) throws IOException {
        var csv = new ClassPathResource("simulation/daily-prices.csv").getFile();
        properties.add("prices.file", csv::getAbsolutePath);
    }

    @Test
    void 투자자는_첫날_시가로_매수하고_종가로_평가한다() {
        var investor = new Investor(simulations);
        var request = new Backtest("005930", FIRST_TRADING_DAY, FIRST_TRADING_DAY, 20,
                StrategySelection.buyAndHold());


        investor.canRunBacktest(request, new Fill(FIRST_TRADING_DAY, Fill.Side.BUY, 10, 2), 24);
    }

    @Test
    void 선행_일봉이_부족하면_교차_전략을_거부한다() {
        var investor = new Investor(simulations);
        var request = new Backtest("005930", FIRST_TRADING_DAY, FIRST_TRADING_DAY, 20,
                StrategySelection.smaCrossover(5, 20));


        investor.cannotRunBacktest(request, Reason.INSUFFICIENT_WARMUP);
    }

    @Test
    void 이동평균이_상향_교차하면_다음_거래일_시가에_매수한다() {
        var investor = new Investor(simulations);
        var crossover = LocalDate.of(2024, 4, 29);
        var nextDay = LocalDate.of(2024, 4, 30);
        var request = new Backtest("005930", crossover, nextDay, 25, StrategySelection.smaCrossover(1, 2));


        investor.canRunBacktest(request, new Fill(nextDay, Fill.Side.BUY, 10, 2), 31);
    }
}
