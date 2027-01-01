package dev.steady.app.backtest.application;

import dev.steady.app.backtest.application.port.in.CalculateInvestmentResultUsecase;
import dev.steady.app.backtest.domain.backtest.InvestmentConditions;
import dev.steady.app.backtest.domain.backtest.RecurringContribution;
import dev.steady.app.backtest.domain.backtest.UnavailableTradingPeriodException.Reason;
import dev.steady.app.backtest.domain.strategy.Strategy;
import dev.steady.app.backtest.domain.strategy.StrategySelection;
import java.time.LocalDate;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.Configuration;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.junit.jupiter.SpringJUnitConfig;

@SpringJUnitConfig
@DisplayName("투자자의 투자 결과 계산")
class BacktestAcceptanceTest {
    @Configuration(proxyBeanMethods = false)
    @ComponentScan({"dev.steady.app.backtest.application", "dev.steady.app.backtest.adapter.out",
        "dev.steady.app.backtest.config"})
    static class TestConfiguration {}

    private static final EngineFixture engine = new EngineFixture();
    private static final LocalDate DAY = LocalDate.of(2024, 4, 22);

    @DynamicPropertySource
    static void connectEngine(DynamicPropertyRegistry properties) {
        properties.add("engine.url", engine::url);
    }

    @AfterAll
    static void stopEngine() {
        engine.close();
    }

    @Autowired
    private CalculateInvestmentResultUsecase calculations;

    @Test
    void 주간_납입_조건을_엔진에_보내고_월요일_종가_체결을_받는다() {
        var investor = new Investor(calculations);
        var request = new InvestmentConditions("005930", DAY, DAY, 100,
                new StrategySelection(Strategy.BUY_AND_HOLD, null, null), new RecurringContribution(100, RecurringContribution.Frequency.WEEKLY));


        investor.canAddCash(request, 200, 4);
    }

    @ParameterizedTest
    @ValueSource(strings = {"005930", "VTI"})
    void 엔진이_지원하는_종목의_체결과_종가_평가액을_확인한다(String symbol) {
        var investor = new Investor(calculations);
        var request = new InvestmentConditions(symbol, DAY, DAY, 100,
                new StrategySelection(Strategy.BUY_AND_HOLD, null, null));


        investor.canBuyAndHold(request, 10, 10, 120);
    }

    @Test
    void 엔진에_등록되지_않은_종목은_지원하지_않는다고_안내한다() {
        var investor = new Investor(calculations);
        var request = new InvestmentConditions("UNKNOWN", DAY, DAY, 100,
                new StrategySelection(Strategy.BUY_AND_HOLD, null, null));


        investor.cannotCalculateForUnsupportedSymbol(request);
    }

    @Test
    void 이동평균_계산에_필요한_이력이_부족하면_투자자에게_거부_사유를_전달한다() {
        var investor = new Investor(calculations);
        var request = new InvestmentConditions("005930", DAY, DAY, 100,
                new StrategySelection(Strategy.SMA_CROSSOVER, 5, 20));


        investor.cannotCalculateInvestmentResult(request, Reason.INSUFFICIENT_WARMUP);
    }
}
