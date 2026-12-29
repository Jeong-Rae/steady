package dev.steady.prices.adapter.out.provider;

import static dev.steady.prices.adapter.out.provider.ProviderFixtures.kisResponse;
import static dev.steady.prices.adapter.out.provider.ProviderFixtures.openDataResponse;
import static java.nio.charset.StandardCharsets.UTF_8;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.sun.net.httpserver.HttpServer;
import dev.steady.prices.domain.price.DailyPrice;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.time.LocalDate;
import java.util.ArrayList;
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
    void 한투_토큰_하나로_백일씩_나눠_원주가를_조회한다() throws Exception {
        responses.add("{\"access_token\":\"token\"}");
        responses.add(kisResponse("20250102"));
        responses.add(kisResponse("20250411"));
        var prices = new ArrayList<DailyPrice>();
        var source = new KisPrices(client, "key", "secret");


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
        var source = new KisPrices(client, "key", "secret");
        var prices = new ArrayList<DailyPrice>();


        assertThatThrownBy(() -> source.fetch(LocalDate.of(2020, 1, 3), LocalDate.of(2025, 1, 3), prices::add))
                .isInstanceOf(IOException.class).hasMessageContaining("한투 일봉 조회 실패");


        assertThat(prices).hasSize(1);
    }
}
