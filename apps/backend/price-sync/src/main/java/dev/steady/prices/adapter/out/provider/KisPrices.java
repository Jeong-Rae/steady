package dev.steady.prices.adapter.out.provider;

import dev.steady.prices.application.port.out.PriceSource;
import dev.steady.prices.domain.price.DailyPrice;
import static java.time.format.DateTimeFormatter.BASIC_ISO_DATE;

import dev.steady.prices.application.sync.PriceSync;
import dev.steady.prices.adapter.out.snapshot.CsvSnapshotStore;
import java.io.IOException;
import java.nio.file.Path;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.function.Consumer;
import tools.jackson.databind.JsonNode;

public final class KisPrices implements PriceSource {
    private static final String QUERY = "/uapi/domestic-stock/v1/quotations/inquire-daily-itemchartprice"
            + "?FID_COND_MRKT_DIV_CODE=J&FID_INPUT_ISCD=" + SYMBOL
            + "&FID_PERIOD_DIV_CODE=D&FID_ORG_ADJ_PRC=1&FID_INPUT_DATE_1=%s&FID_INPUT_DATE_2=%s";
    private final JsonClient client;
    private final String key;
    private final String secret;

    public KisPrices(JsonClient client, String key, String secret) {
        this.client = client;
        this.key = key;
        this.secret = secret;
    }

    @Override
    public void fetch(LocalDate start, LocalDate end, Consumer<DailyPrice> accept)
            throws IOException, InterruptedException {
        fetchKorean(start, end, accept, headers(issueAccessToken(), "FHKST03010100"));
    }

    public record Listing(String exchange, String symbol) {
        public LocalDate closedDay(ZonedDateTime now) {
            var local = now.withZoneSameInstant(ZoneId.of(exchange.equals("KRX") ? "Asia/Seoul" : "America/New_York"));
            return local.getHour() >= 18 ? local.toLocalDate() : local.toLocalDate().minusDays(1);
        }
    }

    public Map<Listing, PriceSource> listings() throws IOException, InterruptedException {
        var token = issueAccessToken();
        var domestic = headers(token, "FHKST03010100");
        var sources = new LinkedHashMap<Listing, PriceSource>();
        sources.put(new Listing("KRX", SYMBOL), (start, end, accept) -> fetchKorean(start, end, accept, domestic));
        var overseas = headers(token, "HHDFS76240000");
        for (String symbol : new String[]{"AAPL", "SPY", "QQQ"}) {
            var exchange = symbol.equals("SPY") ? "AMS" : "NAS";
            sources.put(new Listing(exchange, symbol), new KisUsPrices(client, overseas, exchange, symbol));
        }
        return sources;
    }

    public void collect(Path directory) throws IOException, InterruptedException {
        var now = ZonedDateTime.now();
        for (var entry : listings().entrySet()) {
            var listing = entry.getKey();
            var file = directory.resolve(listing.symbol() + ".csv");
            new PriceSync(entry.getValue(), new CsvSnapshotStore(file)).snapshot(listing.closedDay(now));
        }
    }

    private Map<String, String> headers(String token, String transaction) {
        return Map.of("authorization", "Bearer " + token, "appkey", key, "appsecret", secret,
                "tr_id", transaction, "custtype", "P");
    }

    private void fetchKorean(LocalDate start, LocalDate end, Consumer<DailyPrice> accept, Map<String, String> headers)
            throws IOException, InterruptedException {
        // 한 번에 최대 100건을 반환하므로 달력 기준 100일씩 조회합니다.
        for (var from = start; !from.isAfter(end); from = from.plusDays(100)) {
            var to = from.plusDays(99).isAfter(end) ? end : from.plusDays(99);
            // 연속 조회 시 한투의 초당 호출 한도(EGW00201)를 넘지 않도록 간격을 둡니다.
            if (!from.equals(start)) {
                Thread.sleep(300);
            }
            fetchWindow(from, to, headers, accept);
        }
    }

    private String issueAccessToken() throws IOException, InterruptedException {
        var auth = client.post("/oauth2/tokenP", Map.of(
                "grant_type", "client_credentials", "appkey", key, "appsecret", secret));
        var token = auth.path("access_token").asString("");
        if (token.isBlank()) {
            throw new IOException("한투 접근 토큰을 발급받지 못했습니다.");
        }
        return token;
    }

    private void fetchWindow(LocalDate from, LocalDate to, Map<String, String> headers, Consumer<DailyPrice> accept)
            throws IOException, InterruptedException {
        var path = QUERY.formatted(from.format(BASIC_ISO_DATE), to.format(BASIC_ISO_DATE));
        var result = client.get(path, headers);
        var items = result.path("output2");
        boolean requestSucceeded = "0".equals(result.path("rt_cd").asString(""));
        boolean matchesSymbol = SYMBOL.equals(result.at("/output1/stck_shrn_iscd").asString(""));
        if (!requestSucceeded || !matchesSymbol || !items.isArray() || items.isEmpty()) {
            throw new IOException("한투 일봉 조회 실패 " + from + " ~ " + to);
        }

        for (var item : items) {
            var date = LocalDate.parse(item.required("stck_bsop_date").asString(), BASIC_ISO_DATE);
            if (date.isBefore(from) || date.isAfter(to)) {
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
