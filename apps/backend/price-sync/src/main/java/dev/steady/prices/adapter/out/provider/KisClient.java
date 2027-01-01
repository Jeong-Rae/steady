package dev.steady.prices.adapter.out.provider;

import dev.steady.prices.application.port.out.PriceSource;
import dev.steady.prices.domain.price.DailyPrice;
import static java.time.format.DateTimeFormatter.BASIC_ISO_DATE;

import dev.steady.prices.application.port.out.MarketData;
import java.io.IOException;
import java.time.LocalDate;
import java.util.Map;
import java.util.function.Consumer;
import tools.jackson.databind.JsonNode;

public final class KisClient implements PriceSource {
    private static final String QUERY = "/uapi/domestic-stock/v1/quotations/inquire-daily-itemchartprice"
            + "?FID_COND_MRKT_DIV_CODE=J&FID_INPUT_ISCD=%s"
            + "&FID_PERIOD_DIV_CODE=D&FID_ORG_ADJ_PRC=1&FID_INPUT_DATE_1=%s&FID_INPUT_DATE_2=%s";
    private final JsonClient client;
    private final String key;
    private final String secret;

    public KisClient(JsonClient client, String key, String secret) {
        this.client = client;
        this.key = key;
        this.secret = secret;
    }

    @Override
    public void fetch(LocalDate start, LocalDate end, Consumer<DailyPrice> accept)
            throws IOException, InterruptedException {
        fetchKorean(SYMBOL, start, end, accept, headers(issueAccessToken(), "FHKST03010100"));
    }

    public MarketData session() throws IOException, InterruptedException {
        var token = issueAccessToken();
        var domestic = headers(token, "FHKST03010100");
        var overseas = headers(token, "HHDFS76240000");
        return listing -> listing.isDomestic()
                ? (start, end, accept) -> fetchKorean(listing.symbol(), start, end, accept, domestic)
                : new KisUsPrices(client, overseas, listing.exchange(), listing.symbol());
    }

    private Map<String, String> headers(String token, String transaction) {
        return Map.of("authorization", "Bearer " + token, "appkey", key, "appsecret", secret,
                "tr_id", transaction, "custtype", "P");
    }

    private void fetchKorean(String symbol, LocalDate start, LocalDate end, Consumer<DailyPrice> accept, Map<String, String> headers)
            throws IOException, InterruptedException {
        // 한 번에 최대 100건을 반환하므로 달력 기준 100일씩 조회합니다.
        for (var from = start; !from.isAfter(end); from = from.plusDays(100)) {
            var to = from.plusDays(99).isAfter(end) ? end : from.plusDays(99);
            // 연속 조회 시 한투의 초당 호출 한도(EGW00201)를 넘지 않도록 간격을 둡니다.
            boolean shouldThrottle = !from.equals(start);
            if (shouldThrottle) {
                Thread.sleep(300);
            }
            fetchWindow(symbol, from, to, headers, accept);
        }
    }

    private String issueAccessToken() throws IOException, InterruptedException {
        var auth = client.post("/oauth2/tokenP", Map.of(
                "grant_type", "client_credentials", "appkey", key, "appsecret", secret));
        var token = auth.path("access_token").asString("");
        boolean isTokenMissing = token.isBlank();
        if (isTokenMissing) {
            throw new IOException("한투 접근 토큰을 발급받지 못했습니다.");
        }
        return token;
    }

    private void fetchWindow(String symbol, LocalDate from, LocalDate to, Map<String, String> headers, Consumer<DailyPrice> accept)
            throws IOException, InterruptedException {
        var path = QUERY.formatted(symbol, from.format(BASIC_ISO_DATE), to.format(BASIC_ISO_DATE));
        var result = client.get(path, headers);
        var items = result.path("output2");
        boolean isSuccessful = "0".equals(result.path("rt_cd").asString(""));
        boolean isRequestedSymbol = symbol.equals(result.at("/output1/stck_shrn_iscd").asString(""));
        boolean hasDailyPrices = items.isArray() && !items.isEmpty();
        boolean canReadPrices = isSuccessful && isRequestedSymbol && hasDailyPrices;
        if (!canReadPrices) {
            throw new IOException("한투 일봉 조회 실패 " + from + " ~ " + to);
        }

        for (var item : items) {
            var date = LocalDate.parse(item.required("stck_bsop_date").asString(), BASIC_ISO_DATE);
            boolean isOutsideWindow = date.isBefore(from) || date.isAfter(to);
            if (isOutsideWindow) {
                throw new IOException("한투 조회 기간을 벗어난 거래일입니다. " + date);
            }
            accept.accept(new DailyPrice(date, number(item, "stck_oprc"), number(item, "stck_hgpr"),
                    number(item, "stck_lwpr"), number(item, "stck_clpr"), number(item, "acml_vol")));
        }
    }

    private static long number(JsonNode row, String field) {
        return Long.parseLong(row.required(field).asString());
    }
}
