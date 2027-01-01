package dev.steady.app.backtest.application;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import dev.steady.app.backtest.application.port.in.CalculateInvestmentResultUsecase;
import dev.steady.app.backtest.domain.backtest.InvestmentConditions;
import dev.steady.app.backtest.domain.backtest.UnavailableTradingPeriodException.Reason;
import dev.steady.app.backtest.domain.backtest.UnavailableTradingPeriodException;
import dev.steady.app.backtest.domain.result.Fill;
import dev.steady.app.backtest.domain.shared.InvalidInvestmentConditionsException;
import java.math.BigDecimal;

record Investor(CalculateInvestmentResultUsecase calculations) {
    void canBuyAndHold(InvestmentConditions request, long price, long shares, long closingEquity) {
        var result = calculations.calculate(request);

        assertThat(result.symbol()).isEqualTo(request.symbol());
        assertThat(result.fills()).containsExactly(new Fill(request.start(), Fill.Side.BUY, BigDecimal.valueOf(price), shares));
        assertThat(result.series()).singleElement().satisfies(day -> {
            assertThat(day.candle().date()).isEqualTo(request.start());
            assertThat(day.totalContributed()).isEqualTo(request.initialCash());
            assertThat(day.equity()).isEqualByComparingTo(BigDecimal.valueOf(closingEquity));
        });
        assertThat(result.finalEquity()).isEqualByComparingTo(BigDecimal.valueOf(closingEquity));
    }

    void canAddCash(InvestmentConditions request, long principal, long cash) {
        var result = calculations.calculate(request);


        var day = result.series().getLast();
        assertThat(day.totalContributed()).isEqualTo(principal);
        assertThat(day.cash()).isEqualByComparingTo(BigDecimal.valueOf(cash));
        assertThat(result.fills()).extracting(Fill::price).containsExactly(BigDecimal.TEN, BigDecimal.valueOf(12));
    }

    void cannotCalculateForUnsupportedSymbol(InvestmentConditions request) {
        assertThatExceptionOfType(InvalidInvestmentConditionsException.class)
                .isThrownBy(() -> calculations.calculate(request))
                .satisfies(error -> assertThat(error.reason()).isEqualTo(InvalidInvestmentConditionsException.Reason.UNSUPPORTED_SYMBOL));
    }

    void cannotCalculateInvestmentResult(InvestmentConditions request, Reason reason) {
        assertThatExceptionOfType(UnavailableTradingPeriodException.class)
                .isThrownBy(() -> calculations.calculate(request))
                .satisfies(error -> assertThat(error.reason()).isEqualTo(reason));
    }
}
