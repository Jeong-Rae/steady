package dev.steady.engine.application.simulation;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import dev.steady.engine.application.port.in.RunSimulationUsecase;
import dev.steady.engine.domain.backtest.Backtest;
import dev.steady.engine.domain.marketdata.UnavailableTradingPeriodException.Reason;
import dev.steady.engine.domain.marketdata.UnavailableTradingPeriodException;
import dev.steady.engine.domain.portfolio.Fill;
import dev.steady.engine.domain.shared.InvalidBacktestException;
import dev.steady.engine.domain.shared.money.Dollar;
import dev.steady.engine.domain.shared.money.Won;
import java.math.BigDecimal;

record Investor(RunSimulationUsecase simulations) {
    void canRunBacktest(Backtest request, Fill expectedFill, long expectedFinalEquity) {
        var result = simulations.run(request);


        assertThat(result.symbol()).isEqualTo(request.symbol());
        assertThat(result.series().getFirst().candle().date()).isEqualTo(request.start());
        assertThat(result.series().getLast().equity()).isEqualTo(new Won(expectedFinalEquity));
        assertThat(result.fills()).containsExactly(expectedFill);
        assertThat(result.finalEquity()).isEqualTo(new Won(expectedFinalEquity));
    }

    void canInvestInUsMarket(Backtest request, long quantity, BigDecimal expectedEquity) {
        var result = simulations.run(request);


        assertThat(result.symbol()).isEqualTo(request.symbol());
        assertThat(result.fills()).singleElement().satisfies(fill -> {
            assertThat(fill.date()).isEqualTo(request.start());
            assertThat(fill.price()).isInstanceOf(Dollar.class);
            assertThat(fill.quantity()).isEqualTo(quantity);
        });
        assertThat(result.series().getLast().candle().date()).isEqualTo(request.end());
        assertThat(result.finalEquity()).isInstanceOfSatisfying(Dollar.class,
                dollar -> assertThat(dollar.amount()).isEqualByComparingTo(expectedEquity));
    }

    void cannotInvestInUnknownInstrument(Backtest request) {
        assertThatExceptionOfType(InvalidBacktestException.class)
                .isThrownBy(() -> simulations.run(request))
                .satisfies(error -> assertThat(error.reason()).isEqualTo(InvalidBacktestException.Reason.UNSUPPORTED_SYMBOL));
    }

    void cannotRunBacktest(Backtest request, Reason reason) {
        assertThatExceptionOfType(UnavailableTradingPeriodException.class)
                .isThrownBy(() -> simulations.run(request))
                .satisfies(error -> assertThat(error.reason()).isEqualTo(reason));
    }
}
