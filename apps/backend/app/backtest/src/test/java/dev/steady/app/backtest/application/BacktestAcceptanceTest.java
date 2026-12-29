package dev.steady.app.backtest.application;

import dev.steady.app.backtest.application.port.in.RunBacktestUsecase;
import dev.steady.app.backtest.domain.backtest.Backtest;
import dev.steady.app.backtest.domain.backtest.UnavailableTradingPeriodException.Reason;
import dev.steady.app.backtest.domain.strategy.Strategy;
import dev.steady.app.backtest.domain.strategy.StrategySelection;
import java.time.LocalDate;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.Configuration;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.junit.jupiter.SpringJUnitConfig;

@SpringJUnitConfig
@DisplayName("투자자의 백테스트 실행")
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
    private RunBacktestUsecase backtests;

    @Test
    void 투자자는_신청한_백테스트의_체결과_종가_평가액을_확인한다() {
        var investor = new Investor(backtests);
        var request = new Backtest("005930", DAY, DAY, 100,
                new StrategySelection(Strategy.BUY_AND_HOLD, null, null));


        investor.canBuyAndHold(request, 10, 10, 120);
    }

    @Test
    void 이동평균_계산에_필요한_이력이_부족하면_투자자에게_거부_사유를_전달한다() {
        var investor = new Investor(backtests);
        var request = new Backtest("005930", DAY, DAY, 100,
                new StrategySelection(Strategy.SMA_CROSSOVER, 5, 20));


        investor.cannotRunBacktest(request, Reason.INSUFFICIENT_WARMUP);
    }
}
