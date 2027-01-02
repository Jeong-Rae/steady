package dev.steady.engine.adapter.out.marketdata;

import dev.steady.engine.application.port.out.InstrumentRepository;
import dev.steady.engine.domain.shared.Instrument;
import dev.steady.engine.domain.shared.money.Currency;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Repository;

@Repository
class InstrumentRepositoryAdapter implements InstrumentRepository {
    private enum Product {
        SAMSUNG("005930", "삼성전자", Currency.KRW),
        APPLE("AAPL", "Apple", Currency.USD),
        QQQ("QQQ", "QQQ", Currency.USD),
        SPY("SPY", "SPY", Currency.USD);

        private final Instrument instrument;

        Product(String symbol, String name, Currency currency) {
            instrument = Instrument.listed(symbol, name, currency);
        }
    }

    private final List<Instrument> instruments = Arrays.stream(Product.values())
            .map(product -> product.instrument).toList();

    @Override
    public List<Instrument> findAll() {
        return instruments;
    }

    @Override
    public Optional<Instrument> findBySymbol(String symbol) {
        return instruments.stream().filter(item -> item.symbol().equals(symbol)).findFirst();
    }
}
