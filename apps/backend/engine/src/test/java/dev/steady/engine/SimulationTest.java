package dev.steady.engine;

import dev.steady.engine.domain.Backtest;
import dev.steady.engine.domain.StrategySelection;
import dev.steady.engine.domain.UnavailableTradingPeriodException;
import dev.steady.engine.application.port.in.RunBacktestUsecase;
import dev.steady.engine.application.port.out.DailyPrices;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.NONE)
@DisplayName("CSV 일봉으로 백테스트 실행")
class SimulationTest {
    @Autowired
    private RunBacktestUsecase investor;

    @Autowired
    private DailyPrices prices;

    @Test
    void 투자자는_첫날_시가로_매수하고_종가로_평가한다() {
        var first = prices.load().firstTradingDay();
        var request = new Backtest("005930", first.date(), first.date(), first.open(), StrategySelection.buyAndHold());


        var result = investor.run(request);


        var day = result.series().getFirst().candle();
        assertThat(result.fills().getFirst().price()).isEqualTo(day.open());
        assertThat(result.finalEquity()).isEqualTo(day.close());
    }

    @Test
    void 선행_일봉이_부족하면_교차_전략을_거부한다() {
        var first = prices.load().firstTradingDay();
        var request = new Backtest("005930", first.date(), first.date(), 100_000, StrategySelection.smaCrossover(5, 20));


        assertThatExceptionOfType(UnavailableTradingPeriodException.class)
                .isThrownBy(() -> investor.run(request));
    }
}
