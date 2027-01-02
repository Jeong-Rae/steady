package dev.steady.prices.application.sync;

import dev.steady.prices.application.port.out.MarketData;
import dev.steady.prices.application.port.out.MarketStorage;
import dev.steady.prices.domain.price.DailyPrice;
import java.io.IOException;
import java.time.LocalDate;
import java.time.ZonedDateTime;
import java.util.TreeMap;

public final class MarketSync {
    private final MarketStorage storage;
    private final MarketData market;
    private final MarketData.ExchangeRates rates;

    public MarketSync(MarketStorage storage, MarketData market, MarketData.ExchangeRates rates) {
        this.storage = storage;
        this.market = market;
        this.rates = rates;
    }

    public void run(ZonedDateTime now) throws IOException, InterruptedException {
        var publication = storage.begin();
        LocalDate earliest = LocalDate.MAX;
        LocalDate latest = LocalDate.MIN;
        for (var listing : publication.instruments().registered()) {
            var end = listing.closedDay(now);
            var history = publication.prices().load(listing);
            boolean hasStoredPrices = !history.isEmpty();
            if (!hasStoredPrices) throw new IOException("기존 원주가 필요 " + listing.symbol());
            // 장중 수동 실행 시 이미 저장된 확정 일봉을 되돌리지 않는다.
            boolean wouldRollBackPrices = history.lastKey().isAfter(end);
            if (wouldRollBackPrices) throw new IOException("조회 기준일 확인 " + listing.symbol());
            var start = history.lastKey().minusDays(14);
            var recent = new TreeMap<LocalDate, DailyPrice>();
            market.prices(listing).fetch(start, end, price -> recent.put(price.date(), price));
            boolean hasFetchedPrices = !recent.isEmpty();
            if (!hasFetchedPrices) throw new IOException("시세 응답 없음 " + listing.symbol());
            history.subMap(start, true, end, true).clear();
            history.putAll(recent);
            history.headMap(end.minusYears(10)).clear();
            earliest = earliest.isBefore(history.firstKey()) ? earliest : history.firstKey();
            latest = latest.isAfter(history.lastKey()) ? latest : history.lastKey();

            publication.prices().save(listing, history);
            System.out.println(listing.symbol() + " " + start + " ~ " + history.lastKey());
        }

        var fx = publication.rates().load();
        var first = earliest.minusDays(14);
        fx.headMap(first).clear();
        fx.putAll(rates.fetch(fx.isEmpty() ? first : fx.lastKey().minusDays(14), latest));
        boolean hasRates = !fx.isEmpty();
        if (!hasRates) throw new IOException("환율 응답 없음");
        publication.rates().save(fx);
        publication.publish();
    }
}
