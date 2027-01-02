package dev.steady.prices.adapter.out.snapshot;

import dev.steady.prices.application.port.out.ExchangeRateRepository;
import dev.steady.prices.application.port.out.InstrumentRepository;
import dev.steady.prices.application.port.out.MarketStorage;
import dev.steady.prices.application.port.out.PriceRepository;

public final class StoragePublication implements MarketStorage {
    private final ObjectStore objects;
    private final InstrumentRepositoryAdapter instruments;

    public StoragePublication(ObjectStore objects, InstrumentRepositoryAdapter instruments) {
        this.objects = objects;
        this.instruments = instruments;
    }

    @Override
    public Publication begin() {
        var files = new PublicationFiles(objects);
        instruments.save(files);
        return new Batch(files);
    }

    private final class Batch implements Publication {
        private final PublicationFiles files;
        private final PriceRepository prices;
        private final ExchangeRateRepository rates;

        Batch(PublicationFiles files) {
            this.files = files;
            this.prices = new PriceRepositoryAdapter(files);
            this.rates = new ExchangeRateRepositoryAdapter(files);
        }

        @Override
        public InstrumentRepository instruments() { return instruments; }

        @Override
        public PriceRepository prices() { return prices; }

        @Override
        public ExchangeRateRepository rates() { return rates; }

        @Override
        public void publish() {
            files.publish();
        }
    }
}
