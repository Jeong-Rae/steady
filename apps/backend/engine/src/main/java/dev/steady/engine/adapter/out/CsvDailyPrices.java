package dev.steady.engine.adapter.out;

import dev.steady.contract.Result.Candle;
import dev.steady.engine.application.port.out.DailyPrices;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
class CsvDailyPrices implements DailyPrices {
    private final List<Candle> prices;

    CsvDailyPrices(@Value("${prices.file:../data/005930.csv}") String file) throws IOException {
        try (var rows = Files.lines(Path.of(file))) {
            prices = rows.skip(1).map(CsvDailyPrices::parse).toList();
        }
        if (prices.isEmpty()) {
            throw new IllegalStateException("일봉이 없습니다.");
        }
        for (int i = 1; i < prices.size(); i++) {
            if (!prices.get(i).date().isAfter(prices.get(i - 1).date())) {
                throw new IllegalStateException("거래일 순서가 잘못되었습니다.");
            }
        }
    }

    private static Candle parse(String row) {
        var fields = row.split(",");
        return new Candle(LocalDate.parse(fields[0]), Long.parseLong(fields[1]),
                Long.parseLong(fields[2]), Long.parseLong(fields[3]),
                Long.parseLong(fields[4]), Long.parseLong(fields[5]));
    }

    @Override
    public List<Candle> load() {
        return prices;
    }
}
