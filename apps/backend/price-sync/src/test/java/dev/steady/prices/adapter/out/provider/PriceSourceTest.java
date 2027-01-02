package dev.steady.prices.adapter.out.provider;

import static dev.steady.prices.adapter.out.provider.ProviderFixtures.kisResponse;
import static dev.steady.prices.adapter.out.provider.ProviderFixtures.openDataResponse;
import static java.nio.charset.StandardCharsets.UTF_8;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.sun.net.httpserver.HttpServer;
import dev.steady.prices.domain.Listing;
import dev.steady.prices.domain.price.DailyPrice;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Map;
import java.util.concurrent.ConcurrentLinkedQueue;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("일봉 공급처 HTTP 계약")
class PriceSourceTest {
    private final ConcurrentLinkedQueue<String> responses = new ConcurrentLinkedQueue<>();
    private final ConcurrentLinkedQueue<String> requests = new ConcurrentLinkedQueue<>();
    private HttpServer server;
    private JsonClient client;

    @BeforeEach
    void startServer() throws IOException {
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/", exchange -> {
            try (exchange) {
                var headers = exchange.getRequestHeaders();
                requests.add(exchange.getRequestMethod() + " " + exchange.getRequestURI() + " "
                        + headers.getFirst("authorization") + " " + headers.getFirst("tr_id") + " "
                        + new String(exchange.getRequestBody().readAllBytes(), UTF_8));
                var bytes = responses.remove().getBytes(UTF_8);
                exchange.sendResponseHeaders(200, bytes.length);
                exchange.getResponseBody().write(bytes);
            }
        });
        server.start();
        client = new JsonClient("http://127.0.0.1:" + server.getAddress().getPort());
    }

    @AfterEach
    void stopServer() {
        server.stop(0);
    }

    @Test
    void 한투_세션은_하나의_토큰으로_등록된_국내외_종목을_조회한다() throws Exception {
        responses.add("{\"access_token\":\"token\"}");
        responses.add(kisResponse("20250106").replace("005930", "000660"));
        responses.add(usResponse("DAMSSPY", "20250106"));
        var day = LocalDate.parse("2025-01-06");
        var session = new KisClient(client, "key", "secret").session();


        session.prices(Listing.listed("KRX", "000660", "SK하이닉스", "KRW")).fetch(day, day, price -> {});
        session.prices(Listing.listed("AMS", "SPY", "SPY", "USD")).fetch(day, day, price -> {});


        assertThat(requests.remove()).contains("POST /oauth2/tokenP");
        assertThat(requests.remove()).contains("FID_INPUT_ISCD=000660", "Bearer token FHKST03010100");
        assertThat(requests.remove()).contains("EXCD=AMS&SYMB=SPY", "Bearer token HHDFS76240000");
        assertThat(requests).isEmpty();
    }

    @Test
    void 한투_토큰_하나로_백일씩_나눠_원주가를_조회한다() throws Exception {
        responses.add("{\"access_token\":\"token\"}");
        responses.add(kisResponse("20250102"));
        responses.add(kisResponse("20250411"));
        var prices = new ArrayList<DailyPrice>();
        var source = new KisClient(client, "key", "secret");


        source.fetch(LocalDate.of(2025, 1, 1), LocalDate.of(2025, 4, 11), prices::add);


        assertThat(requests.remove()).contains("POST /oauth2/tokenP", "client_credentials", "key", "secret");
        assertThat(requests.remove()).contains("FID_INPUT_ISCD=005930", "FID_ORG_ADJ_PRC=1",
                "FID_INPUT_DATE_1=20250101&FID_INPUT_DATE_2=20250410", "Bearer token FHKST03010100");
        assertThat(requests.remove()).contains("FID_INPUT_DATE_1=20250411&FID_INPUT_DATE_2=20250411");
        assertThat(prices).containsExactly(new DailyPrice(LocalDate.of(2025, 1, 2), 10, 12, 9, 11, 500),
                new DailyPrice(LocalDate.of(2025, 4, 11), 10, 12, 9, 11, 500));
    }

    @Test
    void 공공데이터의_서비스_키와_페이지_번호를_전달한다() throws Exception {
        responses.add(openDataResponse("20250103"));
        responses.add(openDataResponse("20250102"));
        var prices = new ArrayList<DailyPrice>();
        var source = new OpenDataPrices(client, "a%2Bb=");


        source.fetch(LocalDate.of(2020, 1, 3), LocalDate.of(2025, 1, 3), prices::add);


        assertThat(requests.remove()).contains("serviceKey=a%2Bb%3D", "beginBasDt=20200103", "pageNo=1");
        assertThat(requests.remove()).contains("pageNo=2");
        assertThat(prices).containsExactly(
                new DailyPrice(LocalDate.of(2025, 1, 3), 10, 12, 9, 11, 500),
                new DailyPrice(LocalDate.of(2025, 1, 2), 10, 12, 9, 11, 500));
    }

    @Test
    void 한투가_다음_기간_조회에_실패하면_수집을_중단한다() {
        responses.add("{\"access_token\":\"token\"}");
        responses.add(kisResponse("20200103"));
        responses.add("{\"rt_cd\":\"1\"}");
        var source = new KisClient(client, "key", "secret");
        var prices = new ArrayList<DailyPrice>();


        assertThatThrownBy(() -> source.fetch(LocalDate.of(2020, 1, 3), LocalDate.of(2025, 1, 3), prices::add))
                .isInstanceOf(IOException.class).hasMessageContaining("한투 일봉 조회 실패");


        assertThat(prices).hasSize(1);
    }

    @Test
    void 미국_일봉은_직전_날부터_이어서_조회하고_소수점과_기간을_보존한다() throws Exception {
        var source = new KisUsPrices(client, Map.of(), "NAS", "AAPL");
        var prices = new ArrayList<DailyPrice>();
        responses.add(usResponse("DNASAAPL", "20250106"));
        responses.add(usResponse("DNASAAPL", "20250103"));
        responses.add(usResponse("DNASAAPL", "20241231"));


        source.fetch(LocalDate.of(2025, 1, 2), LocalDate.of(2025, 1, 6), prices::add);


        assertThat(requests.remove()).contains("EXCD=NAS&SYMB=AAPL&GUBN=0&BYMD=20250106&MODP=0");
        assertThat(requests.remove()).contains("BYMD=20250105");
        assertThat(requests.remove()).contains("BYMD=20250102");
        assertThat(prices).extracting(price -> price.date() + "," + price.open() + "," + price.high()
                + "," + price.low() + "," + price.close() + "," + price.volume()).containsExactly(
                "2025-01-06,10.0123,12.0000,9.0120,11.0001,500",
                "2025-01-03,10.0123,12.0000,9.0120,11.0001,500");
    }

    @Test
    void 미국_일봉의_거래소나_종목이_다르면_저장하지_않는다() {
        var source = new KisUsPrices(client, Map.of(), "AMS", "SPY");
        responses.add(usResponse("DNASQQQ", "20250106"));
        var day = LocalDate.of(2025, 1, 6);


        assertThatThrownBy(() -> source.fetch(day, day, price -> {})).isInstanceOf(IOException.class);
    }

    private String usResponse(String symbol, String date) {
        return """
                {"rt_cd":"0","output1":{"rsym":"%s"},"output2":[
                {"xymd":"%s","open":"10.0123","high":"12.0000","low":"9.0120","clos":"11.0001","tvol":"500"}]}
                """.formatted(symbol, date);
    }

    @Test
    void 한국은행에서_원달러_종가를_조회한다() throws Exception {
        responses.add("""
                {"StatisticSearch":{"list_total_count":1,"row":[{"TIME":"20251230","DATA_VALUE":"1439.50"}]}}
                """);
        var rates = new EcosClient(client, "test-key");


        var result = rates.fetch(LocalDate.parse("2025-12-20"), LocalDate.parse("2025-12-31"));


        assertThat(requests.remove()).contains("/731Y003/D/20251220/20251231/0000003");
        assertThat(result.get(LocalDate.parse("2025-12-30"))).isEqualByComparingTo("1439.50");
    }
}
