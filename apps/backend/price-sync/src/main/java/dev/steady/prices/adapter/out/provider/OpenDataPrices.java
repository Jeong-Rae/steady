package dev.steady.prices.adapter.out.provider;

import dev.steady.prices.application.port.out.PriceSource;
import dev.steady.prices.domain.price.DailyPrice;
import static java.nio.charset.StandardCharsets.UTF_8;
import static java.time.format.DateTimeFormatter.BASIC_ISO_DATE;

import java.io.IOException;
import java.net.URLDecoder;
import java.net.URLEncoder;
import java.time.LocalDate;
import java.util.Map;
import java.util.function.Consumer;
import tools.jackson.databind.JsonNode;

public final class OpenDataPrices implements PriceSource {
    private final JsonClient client;
    private final String serviceKey;

    public OpenDataPrices(JsonClient client, String serviceKey) {
        this.client = client;
        var decoded = URLDecoder.decode(serviceKey.replace("+", "%2B"), UTF_8);
        this.serviceKey = URLEncoder.encode(decoded, UTF_8);
    }

    @Override
    public void fetch(LocalDate start, LocalDate end, Consumer<DailyPrice> accept)
            throws IOException, InterruptedException {
        var query = "/1160100/GetStockSecuritiesInfoService_V3/getStockPriceInfo_V3"
                + "?serviceKey=" + serviceKey + "&resultType=json&srtnCd=" + SYMBOL + "&numOfRows=500"
                + "&beginBasDt=" + start.format(BASIC_ISO_DATE) + "&endBasDt=" + end.format(BASIC_ISO_DATE);
        int total = -1;
        int received = 0;
        for (int page = 1; total < 0 || received < total; page++) {
            var result = client.get(query + "&pageNo=" + page, Map.of()).required("response");
            if (!"00".equals(result.at("/header/resultCode").asString(""))) {
                throw new IOException("공공데이터 일봉 조회 실패");
            }
            var body = result.required("body");
            int count = Integer.parseInt(body.required("totalCount").asString());
            var items = body.at("/items/item");
            boolean totalChanged = page > 1 && total != count;
            boolean hasRows = items.isArray() && !items.isEmpty();
            boolean exceedsTotal = received + items.size() > count;
            if (totalChanged || !hasRows || exceedsTotal) {
                throw new IOException("공공데이터 조회 건수가 일치하지 않습니다.");
            }
            total = count;
            for (var item : items) {
                accept.accept(parsePrice(item));
            }
            received += items.size();
        }
    }

    private static DailyPrice parsePrice(JsonNode item) throws IOException {
        if (!SYMBOL.equals(item.required("srtnCd").asString())) {
            throw new IOException("공공데이터 종목 코드가 일치하지 않습니다.");
        }
        var date = LocalDate.parse(item.required("basDt").asString(), BASIC_ISO_DATE);
        return new DailyPrice(date, number(item, "mkp"), number(item, "hipr"),
                number(item, "lopr"), number(item, "clpr"), number(item, "trqu"));
    }

    private static long number(JsonNode row, String field) {
        return Long.parseLong(row.required(field).asString());
    }
}
