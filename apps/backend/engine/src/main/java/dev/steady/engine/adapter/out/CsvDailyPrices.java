package dev.steady.engine.adapter.out;

import dev.steady.contract.Candle;
import dev.steady.engine.application.port.out.DailyPrices;
import dev.steady.engine.domain.PriceHistory;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
class CsvDailyPrices implements DailyPrices {
    private final PriceHistory history;

    CsvDailyPrices(@Value("${prices.file:../data/005930.csv}") String file) {
        history = read(Path.of(file));
    }

    @Override
    public PriceHistory load() {
        return history;
    }

    private static PriceHistory read(Path path) {
        try (var rows = Files.lines(path)) {
            return new PriceHistory(rows.skip(1).map(CsvDailyPrices::parse).toList());
        } catch (IOException | UncheckedIOException exception) {
            throw new IllegalStateException("일봉 파일을 읽을 수 없습니다. " + path, exception);
        } catch (IllegalArgumentException | DateTimeParseException exception) {
            throw new IllegalStateException("일봉 파일의 내용을 확인하세요. " + path, exception);
        }
    }

    private static Candle parse(String row) {
        var fields = row.split(",", -1);
        boolean hasMissingFields = fields.length < 6;

        if (hasMissingFields) {
            throw new IllegalArgumentException("일봉에 날짜, 시가, 고가, 저가, 종가 또는 거래량이 빠졌습니다.");
        }

        return new Candle(LocalDate.parse(fields[0]), Long.parseLong(fields[1]),
                Long.parseLong(fields[2]), Long.parseLong(fields[3]),
                Long.parseLong(fields[4]), Long.parseLong(fields[5]));
    }
}
