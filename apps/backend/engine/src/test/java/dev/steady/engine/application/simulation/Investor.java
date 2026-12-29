package dev.steady.engine.application.simulation;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import dev.steady.engine.application.port.in.RunSimulationUsecase;
import dev.steady.engine.domain.backtest.Backtest;
import dev.steady.engine.domain.marketdata.UnavailableTradingPeriodException.Reason;
import dev.steady.engine.domain.marketdata.UnavailableTradingPeriodException;
import dev.steady.engine.domain.portfolio.Fill;

record Investor(RunSimulationUsecase simulations) {
    void canRunBacktest(Backtest request, Fill expectedFill, long expectedFinalEquity) {
        var result = simulations.run(request);

        assertThat(result.symbol()).isEqualTo(request.symbol());
        assertThat(result.series().getFirst().candle().date()).isEqualTo(request.start());
        assertThat(result.series().getLast().equity()).isEqualTo(expectedFinalEquity);
        assertThat(result.fills()).containsExactly(expectedFill);
        assertThat(result.finalEquity()).isEqualTo(expectedFinalEquity);
    }

    void cannotRunBacktest(Backtest request, Reason reason) {
        assertThatExceptionOfType(UnavailableTradingPeriodException.class)
                .isThrownBy(() -> simulations.run(request))
                .satisfies(error -> assertThat(error.reason()).isEqualTo(reason));
    }
}
