package dev.steady.prices.application.port.out;

public interface MarketStorage {
    Publication begin();

    interface Publication {
        InstrumentRepository instruments();
        PriceRepository prices();
        ExchangeRateRepository rates();
        void publish();
    }
}
