package dev.steady.prices.adapter.out.snapshot;

import dev.steady.prices.application.port.out.PriceRepository;
import dev.steady.prices.domain.Listing;
import dev.steady.prices.domain.history.RawPriceHistory;
import dev.steady.prices.domain.price.DailyPrice;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

final class PriceRepositoryAdapter implements PriceRepository {
    private final PublicationFiles files;

    PriceRepositoryAdapter(PublicationFiles files) {
        this.files = files;
    }

    record Split(LocalDate firstTradingDay, long sharesPerOldShare, LocalDate suspendedFrom, String source) {}

    private static final Map<String, List<Split>> splits = JsonMapper.builder().build().readValue(
            PriceRepositoryAdapter.class.getResourceAsStream("/splits.json"), new TypeReference<>() {});

    private static String base(Listing listing) {
        return "prices/" + listing.exchange() + "/" + listing.symbol() + "/";
    }

    @Override
    public RawPriceHistory load(Listing listing) {
        var prefix = base(listing) + "raw/";
        var history = new ArrayList<DailyPrice>();
        files.list(base(listing)).forEach((path, file) -> {
            boolean isYearlyPriceFile = path.startsWith(prefix) && path.substring(prefix.length()).matches("[0-9]{4}[.]csv");
            if (isYearlyPriceFile) {
                file.content().lines().skip(1).map(DailyPriceCsv::parse)
                        .forEach(history::add);
            }
        });
        return RawPriceHistory.restore(history);
    }

    @Override
    public void save(Listing listing, RawPriceHistory history) {
        var base = base(listing);
        var events = splits.get(listing.symbol());
        boolean hasUniqueSplitDates = events != null
                && events.stream().map(Split::firstTradingDay).distinct().count() == events.size();
        if (!hasUniqueSplitDates) {
            throw new IllegalArgumentException("분할 이력 확인 " + listing.symbol());
        }
        var adjusted = new StringBuilder(DailyPriceCsv.HEADER + ",sharesPerOldShare\n");
        var years = new TreeMap<Integer, StringBuilder>();
        for (var price : history.dailyPrices()) {
            years.computeIfAbsent(price.date().getYear(), year -> new StringBuilder(DailyPriceCsv.HEADER + "\n"))
                    .append(DailyPriceCsv.format(price)).append('\n');
            appendAdjusted(adjusted, price, history.lastDate(), events);
        }
        years.forEach((year, rows) -> files.stage(base + "raw/" + year + ".csv", Manifest.Document.csv(rows.toString())));
        files.stage(base + "adjusted.csv", Manifest.Document.csv(adjusted.toString()));
    }

    private static void appendAdjusted(StringBuilder rows, DailyPrice price, LocalDate end, List<Split> events) {
        long factor = 1;
        for (var split : events) {
            boolean isBeforeSplit = price.date().isBefore(split.firstTradingDay());
            boolean isSplitEffective = !split.firstTradingDay().isAfter(end);
            boolean shouldAdjustPrice = isBeforeSplit && isSplitEffective;
            if (!shouldAdjustPrice) continue;
            boolean isTradingSuspended = split.suspendedFrom() != null && !price.date().isBefore(split.suspendedFrom());
            if (isTradingSuspended) {
                boolean hasTrades = price.volume() != 0;
                if (hasTrades) throw new IllegalArgumentException("거래정지 기간 확인 " + price.date());
                return;
            }
            boolean isValidSplit = split.sharesPerOldShare() >= 2;
            if (!isValidSplit) throw new IllegalArgumentException("분할 배율 확인");
            factor = Math.multiplyExact(factor, split.sharesPerOldShare());
        }
        rows.append(price.date());
        for (var value : List.of(price.open(), price.high(), price.low(), price.close())) {
            rows.append(',').append(value.divide(BigDecimal.valueOf(factor)).stripTrailingZeros().toPlainString());
        }
        rows.append(',').append(Math.multiplyExact(price.volume(), factor)).append(',').append(factor).append('\n');
    }
}
