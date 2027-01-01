package dev.steady.prices.application.sync;

import dev.steady.prices.adapter.out.provider.KisPrices.Listing;
import dev.steady.prices.adapter.out.snapshot.CsvSnapshotStore;
import dev.steady.prices.application.port.out.MarketStore;
import dev.steady.prices.application.port.out.PriceSource;
import dev.steady.prices.domain.price.DailyPrice;
import java.io.IOException;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.ZonedDateTime;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

public record MarketSync(MarketStore store, Map<Listing, PriceSource> prices, Rates rates) {
    public interface Rates {
        Map<LocalDate, BigDecimal> fetch(LocalDate from, LocalDate to) throws IOException, InterruptedException;
    }

    private static final String FX = "prices/FX/USDKRW/close.csv";
    private static final String HEADER = "date,open,high,low,close,volume";
    private static final JsonMapper JSON = JsonMapper.builder().build();

    record Split(LocalDate firstTradingDay, long sharesPerOldShare, LocalDate suspendedFrom, String source) {}

    public void run(ZonedDateTime now) throws IOException, InterruptedException {
        var existing = store.load();
        Manifest.checkFiles(existing);
        var output = new TreeMap<String, String>();
        Map<String, List<Split>> splits;
        try (var input = MarketSync.class.getResourceAsStream("/splits.json")) {
            splits = JSON.readValue(input, new TypeReference<>() {});
        }
        LocalDate earliest = LocalDate.MAX;
        LocalDate latest = LocalDate.MIN;
        for (var entry : prices.entrySet()) {
            var listing = entry.getKey();
            var base = "prices/" + listing.exchange() + "/" + listing.symbol() + "/";
            var end = listing.closedDay(now);
            var history = new TreeMap<LocalDate, DailyPrice>();
            existing.forEach((path, file) -> {
                if (path.startsWith(base + "raw/")) {
                    file.content().lines().skip(1).map(CsvSnapshotStore::parse)
                            .forEach(price -> history.put(price.date(), price));
                }
            });
            if (history.isEmpty()) throw new IOException("기존 원주가 필요 " + base);
            // 장중 수동 실행 시 이미 저장된 확정 일봉을 되돌리지 않는다.
            if (history.lastKey().isAfter(end)) throw new IOException("조회 기준일 확인 " + listing.symbol());
            var start = history.lastKey().minusDays(14);
            var recent = new TreeMap<LocalDate, DailyPrice>();
            entry.getValue().fetch(start, end, price -> recent.put(price.date(), price));
            if (recent.isEmpty()) throw new IOException("시세 응답 없음 " + listing.symbol());
            history.subMap(start, true, end, true).clear();
            history.putAll(recent);
            history.headMap(end.minusYears(10)).clear();
            earliest = earliest.isBefore(history.firstKey()) ? earliest : history.firstKey();
            latest = latest.isAfter(history.lastKey()) ? latest : history.lastKey();

            var events = splits.get(listing.symbol());
            if (events == null || events.stream().map(Split::firstTradingDay).distinct().count() != events.size()) {
                throw new IllegalArgumentException("분할 이력 확인 " + listing.symbol());
            }
            var adjusted = new StringBuilder(HEADER + ",sharesPerOldShare\n");
            var years = new TreeMap<Integer, StringBuilder>();
            for (var price : history.values()) {
                years.computeIfAbsent(price.date().getYear(), year -> new StringBuilder(HEADER + "\n"))
                        .append(CsvSnapshotStore.format(price)).append('\n');
                appendAdjusted(adjusted, price, history.lastKey(), events);
            }
            years.forEach((year, rows) -> output.put(base + "raw/" + year + ".csv", rows.toString()));
            output.put(base + "adjusted.csv", adjusted.toString());
            System.out.println(listing.symbol() + " " + start + " ~ " + history.lastKey());
        }

        var fx = new TreeMap<LocalDate, BigDecimal>();
        if (existing.containsKey(FX)) {
            existing.get(FX).content().lines().skip(1).forEach(line -> {
                var fields = line.split(",");
                fx.put(LocalDate.parse(fields[0]), new BigDecimal(fields[1]));
            });
        }
        var first = earliest.minusDays(14);
        fx.headMap(first).clear();
        fx.putAll(rates.fetch(fx.isEmpty() ? first : fx.lastKey().minusDays(14), latest));
        if (fx.isEmpty()) throw new IOException("환율 응답 없음");
        output.put(FX, fx.entrySet().stream().map(row -> row.getKey() + "," + row.getValue().toPlainString())
                .collect(Collectors.joining("\n", "date,close\n", "\n")));
        Manifest.publish(store, existing, output);
    }

    private static void appendAdjusted(StringBuilder rows, DailyPrice price, LocalDate end, List<Split> events) {
        long factor = 1;
        for (var split : events) {
            if (!price.date().isBefore(split.firstTradingDay()) || split.firstTradingDay().isAfter(end)) continue;
            if (split.suspendedFrom() != null && !price.date().isBefore(split.suspendedFrom())) {
                if (price.volume() != 0) throw new IllegalArgumentException("거래정지 기간 확인 " + price.date());
                return;
            }
            if (split.sharesPerOldShare() < 2) throw new IllegalArgumentException("분할 배율 확인");
            factor = Math.multiplyExact(factor, split.sharesPerOldShare());
        }
        rows.append(price.date());
        for (var value : List.of(price.open(), price.high(), price.low(), price.close())) {
            rows.append(',').append(value.divide(BigDecimal.valueOf(factor)).stripTrailingZeros().toPlainString());
        }
        rows.append(',').append(Math.multiplyExact(price.volume(), factor)).append(',').append(factor).append('\n');
    }
}
