package dev.steady.prices.adapter.out.snapshot;

import dev.steady.prices.application.port.out.ExchangeRateRepository;
import dev.steady.prices.domain.history.ExchangeRateHistory;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.TreeMap;
import java.util.stream.Collectors;

final class ExchangeRateRepositoryAdapter implements ExchangeRateRepository {
    private final PublicationFiles files;

    ExchangeRateRepositoryAdapter(PublicationFiles files) {
        this.files = files;
    }

    private static final String FX = "prices/FX/USDKRW/close.csv";

    @Override
    public ExchangeRateHistory load() {
        var fx = new TreeMap<LocalDate, BigDecimal>();
        var file = files.read(FX);
        if (file != null) {
            file.content().lines().skip(1).forEach(line -> {
                var fields = line.split(",");
                fx.put(LocalDate.parse(fields[0]), new BigDecimal(fields[1]));
            });
        }
        return ExchangeRateHistory.restore(fx);
    }

    @Override
    public void save(ExchangeRateHistory history) {
        var csv = history.closingRates().entrySet().stream().map(row -> row.getKey() + "," + row.getValue().toPlainString())
                .collect(Collectors.joining("\n", "date,close\n", "\n"));
        files.stage(FX, Manifest.Document.csv(csv));
    }
}
