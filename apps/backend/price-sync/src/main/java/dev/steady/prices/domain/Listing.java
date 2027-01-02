package dev.steady.prices.domain;

import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.Objects;

public final class Listing {
    private final String exchange;
    private final String symbol;
    private final String name;
    private final String currency;

    public static Listing listed(String exchange, String symbol, String name, String currency) {
        return new Listing(exchange, symbol, name, currency);
    }

    private Listing(String exchange, String symbol, String name, String currency) {
        this.exchange = exchange;
        this.symbol = symbol;
        this.name = name;
        this.currency = currency;
    }

    public String exchange() { return exchange; }
    public String symbol() { return symbol; }
    public String name() { return name; }
    public String currency() { return currency; }

    public boolean isDomestic() {
        return exchange.equals("KRX");
    }

    public LocalDate closedDay(ZonedDateTime now) {
        var local = now.withZoneSameInstant(ZoneId.of(isDomestic() ? "Asia/Seoul" : "America/New_York"));
        boolean isCloseConfirmed = local.getHour() >= 18;
        return isCloseConfirmed ? local.toLocalDate() : local.toLocalDate().minusDays(1);
    }

    @Override
    public boolean equals(Object other) {
        return other instanceof Listing listing && exchange.equals(listing.exchange) && symbol.equals(listing.symbol);
    }

    @Override
    public int hashCode() {
        return Objects.hash(exchange, symbol);
    }
}
