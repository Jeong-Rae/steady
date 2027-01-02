package dev.steady.engine.adapter.out.marketdata;

import dev.steady.engine.application.port.out.ExchangeRateRepository;
import dev.steady.engine.domain.marketdata.ClosingRate;
import dev.steady.engine.domain.marketdata.ExchangeRateHistory;
import java.io.IOException;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import org.springframework.stereotype.Repository;

@Repository
class ExchangeRateRepositoryAdapter implements ExchangeRateRepository {
    private final ExchangeRateHistory history;

    ExchangeRateRepositoryAdapter(CsvRepository csv) throws IOException {
        var file = csv.read("USDKRW.csv");
        if (!"date,close".equals(file.header())) {
            throw new IllegalArgumentException("환율 열 이름이나 순서가 잘못되었습니다.");
        }
        var rates = new ArrayList<ClosingRate>();
        for (var line : file.rows()) {
            var fields = line.split(",", -1);
            if (fields.length != 2) throw new IllegalArgumentException("환율 열 개수가 잘못되었습니다.");
            rates.add(new ClosingRate(LocalDate.parse(fields[0]), new BigDecimal(fields[1])));
        }
        history = ExchangeRateHistory.of(rates);
    }

    @Override
    public ExchangeRateHistory load() {
        return history;
    }
}
