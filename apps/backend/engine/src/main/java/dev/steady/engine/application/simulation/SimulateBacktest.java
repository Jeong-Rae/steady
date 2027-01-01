package dev.steady.engine.application.simulation;

import dev.steady.engine.application.port.in.RunSimulationUsecase;
import dev.steady.engine.application.port.out.DailyPrices;
import dev.steady.engine.application.port.out.InstrumentRepository;
import dev.steady.engine.domain.backtest.Backtest;
import dev.steady.engine.domain.portfolio.BacktestResult;
import dev.steady.engine.domain.portfolio.Portfolio;
import dev.steady.engine.domain.shared.InvalidBacktestException;
import dev.steady.engine.domain.shared.InvalidBacktestException.Reason;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
class SimulateBacktest implements RunSimulationUsecase {
    private final InstrumentRepository instruments;
    private final DailyPrices prices;
    private final TradingStrategies strategies;

    SimulateBacktest(InstrumentRepository instruments, DailyPrices prices, TradingStrategies strategies) {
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
    public BacktestResult run(Backtest backtest) {
        var instrument = instruments.findBySymbol(backtest.symbol())
                .orElseThrow(() -> new InvalidBacktestException(Reason.UNSUPPORTED_SYMBOL));
        var history = prices.load(instrument);
        var window = history.windowFor(backtest);
        var strategy = strategies.prepare(backtest.strategy(), window);
        var portfolio = Portfolio.open(instrument, backtest.initialCash());

        window.replay(strategy, portfolio, backtest);

        return portfolio.result();
    }
}
