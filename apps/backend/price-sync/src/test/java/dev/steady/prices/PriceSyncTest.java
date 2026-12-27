package dev.steady.prices;

import static java.nio.charset.StandardCharsets.UTF_8;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.concurrent.ConcurrentLinkedQueue;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class PriceSyncTest {
    private final ConcurrentLinkedQueue<String> responses = new ConcurrentLinkedQueue<>();
    private final ConcurrentLinkedQueue<String> requests = new ConcurrentLinkedQueue<>();
    private HttpServer server;
    private JsonClient client;
    @TempDir Path directory;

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
    void 공공데이터의_모든_페이지를_날짜순으로_저장한다() throws Exception {
        responses.add(openDataResponse("20250103"));
        responses.add(openDataResponse("20250102"));
        var file = Files.writeString(directory.resolve("005930.csv"),
                "date,open,high,low,close,volume\n2020-01-02,10,12,9,11,500\n");
        var sync = new PriceSync(new OpenDataPrices(client, "a%2Bb="), file);


        sync.refresh(LocalDate.of(2025, 1, 3));


        assertThat(requests.remove()).contains("serviceKey=a%2Bb%3D", "beginBasDt=20200103", "pageNo=1");
        assertThat(requests.remove()).contains("pageNo=2");
        assertThat(Files.readAllLines(file)).containsExactly("date,open,high,low,close,volume",
                "2020-01-02,10,12,9,11,500", "2025-01-02,10,12,9,11,500", "2025-01-03,10,12,9,11,500");
    }

    @Test
    void 한투가_다음_기간_조회에_실패하면_기존_파일을_보존한다() throws Exception {
        responses.add("{\"access_token\":\"token\"}");
        responses.add(kisResponse("20200103"));
        responses.add("{\"rt_cd\":\"1\"}");
        var file = Files.writeString(directory.resolve("005930.csv"), "original");
        var sync = new PriceSync(new KisPrices(client, "key", "secret"), file);


        assertThatThrownBy(() -> sync.refresh(LocalDate.of(2025, 1, 3))).isInstanceOf(IOException.class);


        assertThat(Files.readString(file)).isEqualTo("original");
    }

    @Test
    void 기존_거래일이_누락되면_파일을_교체하지_않는다() throws Exception {
        var original = "date,open,high,low,close,volume\n2025-01-02,10,12,9,11,500\n";
        var file = Files.writeString(directory.resolve("005930.csv"), original);
        var sync = new PriceSync((start, end, accept) ->
                accept.accept(new DailyPrice(end, 10, 12, 9, 11, 500)), file);


        assertThatThrownBy(() -> sync.refresh(LocalDate.of(2025, 1, 3))).hasMessageContaining("2025-01-02");


        assertThat(Files.readString(file)).isEqualTo(original);
    }

    private String kisResponse(String date) {
        return """
                {"rt_cd":"0","output1":{"stck_shrn_iscd":"005930"},"output2":[
                {"stck_bsop_date":"%s","stck_oprc":"10","stck_hgpr":"12","stck_lwpr":"9",
                "stck_clpr":"11","acml_vol":"500"}]}
                """.formatted(date);
    }

    private String openDataResponse(String date) {
        return """
                {"response":{"header":{"resultCode":"00"},"body":{"totalCount":2,"items":{"item":[
                {"srtnCd":"005930","basDt":"%s","mkp":"10","hipr":"12","lopr":"9","clpr":"11","trqu":"500"}
                ]}}}}
                """.formatted(date);
    }
}
