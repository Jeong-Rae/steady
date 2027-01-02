package dev.steady.prices.application.sync;

import dev.steady.prices.application.port.out.MarketData;
import dev.steady.prices.application.port.out.MarketStorage;
import dev.steady.prices.domain.price.DailyPrice;
import java.io.IOException;
import java.time.LocalDate;
import java.time.ZonedDateTime;
import java.util.ArrayList;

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
        var instruments = publication.instruments();
        var prices = publication.prices();
        var exchangeRates = publication.rates();
        LocalDate earliest = LocalDate.MAX;
        LocalDate latest = LocalDate.MIN;
        for (var listing : instruments.registered()) {
            var end = listing.closedDay(now);
            var history = prices.load(listing);
            boolean hasStoredPrices = !history.isEmpty();
            if (!hasStoredPrices) throw new IOException("기존 원주가 필요 " + listing.symbol());
            // 장중 수동 실행 시 이미 저장된 확정 일봉을 되돌리지 않는다.
            boolean wouldRollBackPrices = history.lastDate().isAfter(end);
            if (wouldRollBackPrices) throw new IOException("조회 기준일 확인 " + listing.symbol());
            var start = history.refreshFrom();
            var recent = new ArrayList<DailyPrice>();
            var source = market.prices(listing);
            source.fetch(start, end, recent::add);
            boolean hasFetchedPrices = !recent.isEmpty();
            if (!hasFetchedPrices) throw new IOException("시세 응답 없음 " + listing.symbol());
            history.replaceRecent(end, recent);
            earliest = earliest.isBefore(history.firstDate()) ? earliest : history.firstDate();
            latest = latest.isAfter(history.lastDate()) ? latest : history.lastDate();

            prices.save(listing, history);
            System.out.println(listing.symbol() + " " + start + " ~ " + history.lastDate());
        }

        var fx = exchangeRates.load();
        var first = fx.prepareRefresh(earliest);
        fx.merge(rates.fetch(first, latest));
        boolean hasRates = !fx.isEmpty();
        if (!hasRates) throw new IOException("환율 응답 없음");
        exchangeRates.save(fx);
        publication.publish();
    }
}
