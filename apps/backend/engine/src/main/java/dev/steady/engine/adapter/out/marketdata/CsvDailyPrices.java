package dev.steady.engine.adapter.out.marketdata;

import dev.steady.engine.application.port.out.DailyPrices;
import dev.steady.engine.application.port.out.InstrumentRepository;
import dev.steady.engine.domain.marketdata.PriceHistory;
import dev.steady.engine.domain.shared.Candle;
import dev.steady.engine.domain.shared.Instrument;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.HashMap;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
class CsvDailyPrices implements DailyPrices {
    private static final String HEADER = "date,open,high,low,close,volume";
    private final Map<String, PriceHistory> histories;

    CsvDailyPrices(@Value("${prices.adjusted-directory}") Path directory, InstrumentRepository instruments) {
        var loaded = new HashMap<String, PriceHistory>();
        for (var instrument : instruments.findAll()) {
            loaded.put(instrument.symbol(), read(directory.resolve(instrument.symbol() + ".csv")));
        }
        histories = Map.copyOf(loaded);
    }

    @Override
    public PriceHistory load(Instrument instrument) {
        return histories.get(instrument.symbol());
    }

    private static PriceHistory read(Path path) {
        try (var reader = Files.newBufferedReader(path)) {
            var header = reader.readLine();
            boolean adjusted = (HEADER + ",sharesPerOldShare").equals(header);
            if (!adjusted && !HEADER.equals(header)) {
                throw new IllegalArgumentException("일봉 열 이름이나 순서가 잘못되었습니다.");
            }
            int columns = adjusted ? 7 : 6;
            return new PriceHistory(reader.lines().map(line -> parse(line, columns)).toList());
        } catch (IOException | UncheckedIOException exception) {
            throw new IllegalStateException("일봉 파일을 읽을 수 없습니다. " + path, exception);
        } catch (IllegalArgumentException | DateTimeParseException exception) {
            throw new IllegalStateException("일봉 파일의 내용을 확인하세요. " + path, exception);
        }
    }

    private static Candle parse(String row, int columns) {
        var fields = row.split(",", -1);
        if (fields.length != columns) {
            throw new IllegalArgumentException("일봉 열 개수가 잘못되었습니다.");
        }
        return new Candle(LocalDate.parse(fields[0]), new BigDecimal(fields[1]), new BigDecimal(fields[2]),
                new BigDecimal(fields[3]), new BigDecimal(fields[4]), Long.parseLong(fields[5]),
                columns == 7 ? Long.parseLong(fields[6]) : 1);
    }
}
