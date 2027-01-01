package dev.steady.engine.adapter.out.marketdata;

import dev.steady.engine.application.port.out.ExchangeRates;
import dev.steady.engine.domain.marketdata.ClosingRate;
import dev.steady.engine.domain.marketdata.UnavailableTradingPeriodException;
import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.util.NavigableMap;
import java.util.TreeMap;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
class CsvExchangeRates implements ExchangeRates {
    private final NavigableMap<LocalDate, ClosingRate> rates = new TreeMap<>();

    CsvExchangeRates(@Value("${prices.adjusted-directory}") Path directory) throws IOException {
        try (var reader = Files.newBufferedReader(directory.resolve("USDKRW.csv"))) {
            if (!"date,close".equals(reader.readLine())) {
                throw new IllegalArgumentException("환율 열 이름이나 순서가 잘못되었습니다.");
            }
            for (String line; (line = reader.readLine()) != null;) {
                var fields = line.split(",", -1);
                if (fields.length != 2) throw new IllegalArgumentException("환율 열 개수가 잘못되었습니다.");
                var rate = new ClosingRate(LocalDate.parse(fields[0]), new BigDecimal(fields[1]));
                if (rates.putIfAbsent(rate.date(), rate) != null) {
                    throw new IllegalArgumentException("환율 기준일이 중복되었습니다. " + rate.date());
                }
            }
        }
        if (rates.isEmpty()) throw new IllegalArgumentException("환율 기록이 없습니다.");
    }

    @Override
    public ClosingRate closeOnOrBefore(LocalDate date) {
        var entry = rates.floorEntry(date);
        if (entry == null || entry.getKey().isBefore(date.minusDays(14))) {
            throw new UnavailableTradingPeriodException(UnavailableTradingPeriodException.Reason.OUTSIDE_HISTORY);
        }
        return entry.getValue();
    }
}
