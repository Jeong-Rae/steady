package dev.steady.app.backtest.application;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import dev.steady.app.backtest.application.port.in.RunBacktestUsecase;
import dev.steady.app.backtest.domain.Backtest;
import dev.steady.app.backtest.domain.Fill;
import dev.steady.app.backtest.domain.UnavailableTradingPeriodException;
import dev.steady.app.backtest.domain.UnavailableTradingPeriodException.Reason;

record Investor(RunBacktestUsecase backtests) {
    void canBuyAndHold(Backtest request, long price, long shares, long closingEquity) {
        var result = backtests.run(request);

        assertThat(result.symbol()).isEqualTo(request.symbol());
        assertThat(result.fills()).containsExactly(new Fill(request.start(), Fill.Side.BUY, price, shares));
        assertThat(result.series()).singleElement().satisfies(day -> {
            assertThat(day.candle().date()).isEqualTo(request.start());
            assertThat(day.equity()).isEqualTo(closingEquity);
        });
        assertThat(result.finalEquity()).isEqualTo(closingEquity);
    }

    void cannotRunBacktest(Backtest request, Reason reason) {
        assertThatExceptionOfType(UnavailableTradingPeriodException.class)
                .isThrownBy(() -> backtests.run(request))
                .satisfies(error -> assertThat(error.reason()).isEqualTo(reason));
    }
}
