package dev.steady.engine.application.simulation;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import dev.steady.engine.application.port.in.CalculateInvestmentResultUsecase;
import dev.steady.engine.domain.backtest.InvestmentConditions;
import dev.steady.engine.domain.marketdata.UnavailableTradingPeriodException.Reason;
import dev.steady.engine.domain.marketdata.UnavailableTradingPeriodException;
import dev.steady.engine.domain.portfolio.Fill;
import dev.steady.engine.domain.shared.InvalidInvestmentConditionsException;
import dev.steady.engine.domain.shared.money.Dollar;
import dev.steady.engine.domain.shared.money.Money;
import dev.steady.engine.domain.shared.money.Won;
import java.math.BigDecimal;

record Investor(CalculateInvestmentResultUsecase calculations) {
    void canCalculateInvestmentResult(InvestmentConditions request, Fill expectedFill, long expectedFinalEquity) {
        var result = calculations.calculate(request);


        assertThat(result.symbol()).isEqualTo(request.symbol());
        assertThat(result.series().getFirst().candle().date()).isEqualTo(request.start());
        assertThat(result.series().getLast().equity()).isEqualTo(new Won(expectedFinalEquity));
        assertThat(result.fills()).containsExactly(expectedFill);
        assertThat(result.finalEquity()).isEqualTo(new Won(expectedFinalEquity));
    }

    void canInvestContributions(InvestmentConditions request, Fill fill, long principal, Money cash) {
        var result = calculations.calculate(request);


        var last = result.series().getLast();
        assertThat(result.fills()).containsExactly(fill);
        assertThat(last.totalContributed()).isEqualTo(principal);
        assertThat(last.cash()).isEqualTo(cash);
        assertThat(result.finalEquity().currency()).isEqualTo(cash.currency());
    }

    void canInvestInUsMarket(InvestmentConditions request, long quantity, BigDecimal expectedEquity) {
        var result = calculations.calculate(request);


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

    void cannotInvestInUnknownInstrument(InvestmentConditions request) {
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
