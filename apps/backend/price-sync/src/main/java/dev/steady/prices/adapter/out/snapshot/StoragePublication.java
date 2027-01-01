package dev.steady.prices.adapter.out.snapshot;

import dev.steady.prices.application.port.out.MarketStorage;

public record StoragePublication(ObjectStore objects, InstrumentRepository instruments) implements MarketStorage {
    @Override
    public Publication begin() {
        var files = new PublicationFiles(objects);
        instruments.save(files);
        return new Batch(files, instruments, new PriceRepository(files), new ExchangeRateRepository(files));
    }

    private record Batch(PublicationFiles files, Instruments instruments, Prices prices, Rates rates)
            implements Publication {
        @Override
        public void publish() {
            files.publish();
        }
    }
}
