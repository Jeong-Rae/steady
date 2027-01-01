package dev.steady.prices.adapter.out.snapshot;

import dev.steady.prices.application.port.out.MarketStorage;
import dev.steady.prices.domain.Listing;
import dev.steady.prices.domain.price.DailyPrice;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.NavigableMap;
import java.util.TreeMap;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

record PriceRepository(PublicationFiles files) implements MarketStorage.Prices {
    private static final String HEADER = "date,open,high,low,close,volume";

    record Split(LocalDate firstTradingDay, long sharesPerOldShare, LocalDate suspendedFrom, String source) {}

    private static final Map<String, List<Split>> splits = JsonMapper.builder().build().readValue(
            PriceRepository.class.getResourceAsStream("/splits.json"), new TypeReference<>() {});

    private static String base(Listing listing) {
        return "prices/" + listing.exchange() + "/" + listing.symbol() + "/";
    }

    @Override
    public NavigableMap<LocalDate, DailyPrice> load(Listing listing) {
        var prefix = base(listing) + "raw/";
        var history = new TreeMap<LocalDate, DailyPrice>();
        files.list(base(listing)).forEach((path, file) -> {
            if (path.startsWith(prefix) && path.substring(prefix.length()).matches("[0-9]{4}[.]csv")) {
                file.content().lines().skip(1).map(CsvSnapshotStore::parse)
                        .forEach(price -> history.put(price.date(), price));
            }
        });
        return history;
    }

    @Override
    public void save(Listing listing, NavigableMap<LocalDate, DailyPrice> history) {
        var base = base(listing);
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
        years.forEach((year, rows) -> files.stage(base + "raw/" + year + ".csv", Manifest.Document.csv(rows.toString())));
        files.stage(base + "adjusted.csv", Manifest.Document.csv(adjusted.toString()));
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
