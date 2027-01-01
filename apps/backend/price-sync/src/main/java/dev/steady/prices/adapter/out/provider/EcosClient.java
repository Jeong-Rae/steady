package dev.steady.prices.adapter.out.provider;

import dev.steady.prices.application.port.out.MarketData;
import java.io.IOException;
import java.math.BigDecimal;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.Map;
import java.util.TreeMap;

import static java.time.format.DateTimeFormatter.BASIC_ISO_DATE;

public final class EcosClient implements MarketData.ExchangeRates {
    private final JsonClient client;
    private final String key;

    public EcosClient(JsonClient client, String key) {
        this.client = client;
        this.key = key;
    }

    @Override
    public Map<LocalDate, BigDecimal> fetch(LocalDate start, LocalDate end) throws IOException, InterruptedException {
        var rates = new TreeMap<LocalDate, BigDecimal>();
        for (var from = start; !from.isAfter(end); from = from.plusDays(365)) {
            var to = from.plusDays(364).isAfter(end) ? end : from.plusDays(364);
            var path = "/api/StatisticSearch/" + URLEncoder.encode(key, StandardCharsets.UTF_8)
                    + "/json/kr/1/1000/731Y003/D/" + from.format(BASIC_ISO_DATE) + "/" + to.format(BASIC_ISO_DATE)
                    + "/0000003";
            var response = client.get(path, Map.of());
            boolean hasNoData = "INFO-200".equals(response.at("/RESULT/CODE").asString(""));
            boolean isLastWindow = to.equals(end);
            boolean shouldKeepLastRate = hasNoData && isLastWindow;
            if (shouldKeepLastRate) break;
            var data = response.required("StatisticSearch");
            var rows = data.required("row");
            boolean hasAllRates = rows.isArray() && rows.size() == data.required("list_total_count").asInt();
            if (!hasAllRates) {
                throw new IOException("ECOS 환율 조회 실패 " + from);
            }
            for (var row : rows) {
                var date = LocalDate.parse(row.required("TIME").asString(), BASIC_ISO_DATE);
                var rate = new BigDecimal(row.required("DATA_VALUE").asString());
                boolean isPositiveRate = rate.signum() > 0;
                boolean isOutsideWindow = date.isBefore(from) || date.isAfter(to);
                boolean isInvalidRate = !isPositiveRate || isOutsideWindow;
                if (isInvalidRate) {
                    throw new IOException("ECOS 환율 확인 필요 " + date);
                }
                rates.put(date, rate);
            }
        }
        return rates;
    }
}
