package dev.steady.prices.adapter.out.snapshot;

import dev.steady.prices.application.port.out.MarketStorage;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.NavigableMap;
import java.util.TreeMap;
import java.util.stream.Collectors;

final class ExchangeRateRepository implements MarketStorage.Rates {
    private final PublicationFiles files;

    ExchangeRateRepository(PublicationFiles files) {
        this.files = files;
    }

    private static final String FX = "prices/FX/USDKRW/close.csv";

    @Override
    public NavigableMap<LocalDate, BigDecimal> load() {
        var fx = new TreeMap<LocalDate, BigDecimal>();
        var file = files.read(FX);
        if (file != null) {
            file.content().lines().skip(1).forEach(line -> {
                var fields = line.split(",");
                fx.put(LocalDate.parse(fields[0]), new BigDecimal(fields[1]));
            });
        }
        return fx;
    }

    @Override
    public void save(NavigableMap<LocalDate, BigDecimal> history) {
        var csv = history.entrySet().stream().map(row -> row.getKey() + "," + row.getValue().toPlainString())
                .collect(Collectors.joining("\n", "date,close\n", "\n"));
        files.stage(FX, Manifest.Document.csv(csv));
    }
}
