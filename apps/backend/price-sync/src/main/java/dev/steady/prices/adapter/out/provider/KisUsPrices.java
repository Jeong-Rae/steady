package dev.steady.prices.adapter.out.provider;

import dev.steady.prices.application.port.out.PriceSource;
import dev.steady.prices.domain.price.DailyPrice;

import static java.time.format.DateTimeFormatter.BASIC_ISO_DATE;

import java.io.IOException;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Map;
import java.util.function.Consumer;
import tools.jackson.databind.JsonNode;

final class KisUsPrices implements PriceSource {
    private static final String QUERY = "/uapi/overseas-price/v1/quotations/dailyprice"
            + "?AUTH=&EXCD=%s&SYMB=%s&GUBN=0&BYMD=%s&MODP=0";

    private final JsonClient client;
    private final Map<String, String> headers;
    private final String exchange;
    private final String symbol;

    KisUsPrices(JsonClient client, Map<String, String> headers, String exchange, String symbol) {
        this.client = client;
        this.headers = headers;
        this.exchange = exchange;
        this.symbol = symbol;
    }

    @Override
    public void fetch(LocalDate start, LocalDate end, Consumer<DailyPrice> accept)
            throws IOException, InterruptedException {
        var cursor = end;
        while (!cursor.isBefore(start)) {
            Thread.sleep(300);
            var result = client.get(QUERY.formatted(exchange, symbol, cursor.format(BASIC_ISO_DATE)), headers);
            var items = result.path("output2");
            if (!"0".equals(result.path("rt_cd").asString(""))
                    || !("D" + exchange + symbol).equals(result.at("/output1/rsym").asString(""))
                    || !items.isArray() || items.isEmpty()) {
                throw new IOException("한투 미국 일봉 조회 실패 " + symbol + " " + cursor);
            }

            // 응답은 최신 거래일부터 최대 100건입니다. 마지막 거래일 직전부터 다시 조회합니다.
            for (var item : items) {
                var date = LocalDate.parse(item.required("xymd").asString(), BASIC_ISO_DATE);
                if (date.isAfter(cursor)) {
                    throw new IOException("미국 일봉 날짜가 역순이 아닙니다. " + symbol + " " + date);
                }
                if (date.isBefore(start)) {
                    return;
                }
                accept.accept(new DailyPrice(date, price(item, "open"), price(item, "high"),
                        price(item, "low"), price(item, "clos"), Long.parseLong(item.required("tvol").asString())));
                cursor = date.minusDays(1);
            }
        }
    }

    private static BigDecimal price(JsonNode item, String key) {
        return new BigDecimal(item.required(key).asString());
    }
}
