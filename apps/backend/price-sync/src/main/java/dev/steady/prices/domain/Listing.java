package dev.steady.prices.domain;

import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZonedDateTime;

public record Listing(String exchange, String symbol, String name, String currency) {
    public LocalDate closedDay(ZonedDateTime now) {
        var local = now.withZoneSameInstant(ZoneId.of(exchange.equals("KRX") ? "Asia/Seoul" : "America/New_York"));
        return local.getHour() >= 18 ? local.toLocalDate() : local.toLocalDate().minusDays(1);
    }
}
