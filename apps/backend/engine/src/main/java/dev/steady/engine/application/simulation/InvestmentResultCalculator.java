package dev.steady.engine.application.simulation;

import dev.steady.engine.application.port.in.CalculateInvestmentResultUsecase;
import dev.steady.engine.application.port.out.DailyPrices;
import dev.steady.engine.application.port.out.InstrumentRepository;
import dev.steady.engine.domain.backtest.InvestmentConditions;
import dev.steady.engine.domain.portfolio.InvestmentResult;
import dev.steady.engine.domain.portfolio.Portfolio;
import dev.steady.engine.domain.shared.Instrument;
import dev.steady.engine.domain.shared.InvalidInvestmentConditionsException.Reason;
import dev.steady.engine.domain.shared.InvalidInvestmentConditionsException;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
class InvestmentResultCalculator implements CalculateInvestmentResultUsecase {
    private final InstrumentRepository instruments;
    private final DailyPrices prices;
    private final TradingStrategies strategies;

    InvestmentResultCalculator(InstrumentRepository instruments, DailyPrices prices, TradingStrategies strategies) {
        this.instruments = instruments;
        this.prices = prices;
        this.strategies = strategies;
    }

    @Override
    public List<AvailableInstrument> instruments() {
        var available = new ArrayList<AvailableInstrument>();
        for (var instrument : instruments.findAll()) {
            var history = prices.load(instrument);
            available.add(new AvailableInstrument(instrument.symbol(), instrument.displayName(), instrument.currency(),
                    history.firstTradingDay().date(), history.lastTradingDate()));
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
        var conversion = conditions.conversion();
        if (conversion != null && conversion.currency() != instrument.currency()) {
            window = window.convertPrices(conversion);
            instrument = new Instrument(instrument.symbol(), instrument.displayName(), conversion.currency());
        }
        var portfolio = Portfolio.open(instrument, conditions.initialCash());

        window.replay(strategy, portfolio, conditions);

        return portfolio.result();
    }
}
