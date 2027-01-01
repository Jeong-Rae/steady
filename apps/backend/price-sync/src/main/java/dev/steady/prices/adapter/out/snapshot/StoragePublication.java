package dev.steady.prices.adapter.out.snapshot;

import dev.steady.prices.application.port.out.MarketStorage;

public final class StoragePublication implements MarketStorage {
    private final ObjectStore objects;
    private final InstrumentRepository instruments;

    public StoragePublication(ObjectStore objects, InstrumentRepository instruments) {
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
        private final Prices prices;
        private final Rates rates;

        Batch(PublicationFiles files) {
            this.files = files;
            this.prices = new PriceRepository(files);
            this.rates = new ExchangeRateRepository(files);
        }

        @Override
        public Instruments instruments() { return instruments; }

        @Override
        public Prices prices() { return prices; }

        @Override
        public Rates rates() { return rates; }

        @Override
        public void publish() {
            files.publish();
        }
    }
}
