package dev.steady.engine.application.simulation;

import dev.steady.engine.application.port.in.CalculateInvestmentResultUsecase;
import dev.steady.engine.application.port.out.ExchangeRateRepository;
import dev.steady.engine.application.port.out.InstrumentRepository;
import dev.steady.engine.application.port.out.PriceHistoryRepository;
import dev.steady.engine.domain.backtest.InvestmentConditions;
import dev.steady.engine.domain.backtest.PriceConversion;
import dev.steady.engine.domain.portfolio.InvestmentResult;
import dev.steady.engine.domain.portfolio.Portfolio;
import dev.steady.engine.domain.shared.InvalidInvestmentConditionsException.Reason;
import dev.steady.engine.domain.shared.InvalidInvestmentConditionsException;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
class InvestmentResultCalculator implements CalculateInvestmentResultUsecase {
    private final InstrumentRepository instruments;
    private final PriceHistoryRepository prices;
    private final ExchangeRateRepository rates;
    private final TradingStrategies strategies;

    InvestmentResultCalculator(InstrumentRepository instruments, PriceHistoryRepository prices,
                               TradingStrategies strategies, ExchangeRateRepository rates) {
        this.instruments = instruments;
        this.prices = prices;
        this.rates = rates;
        this.strategies = strategies;
    }

    @Override
    public List<AvailableInstrument> instruments() {
        var available = new ArrayList<AvailableInstrument>();
        for (var instrument : instruments.findAll()) {
            var history = prices.load(instrument);
            available.add(new AvailableInstrument(instrument.symbol(), instrument.displayName(), instrument.currency(),
                    history.firstTradingDate(), history.lastTradingDate()));
        }
        return available;
    }

    @Override
    public InvestmentResult calculate(InvestmentConditions conditions) {
        var instrument = instruments.findBySymbol(conditions.symbol())
                .orElseThrow(() -> new InvalidInvestmentConditionsException(Reason.UNSUPPORTED_SYMBOL));
        var history = prices.load(instrument);
        var window = history.windowFor(conditions);
        var strategy = strategies.prepare(conditions.strategy(), window);
        var exchangeRates = rates.load();
        var rate = exchangeRates.closeOnOrBefore(window.lastTradingDate());
        var currency = conditions.currency() == null ? instrument.currency() : conditions.currency();
        if (currency != instrument.currency()) {
            var conversion = new PriceConversion(currency, rate.wonPerDollar());
            window = window.convertPrices(conversion);
        }
        var portfolio = Portfolio.open(instrument, conditions.initialCash(), currency);

        window.replay(strategy, portfolio, conditions);

        return portfolio.result(rate);
    }
}
