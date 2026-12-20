package dev.steady.service.adapter.out;

import dev.steady.contract.Backtest;
import dev.steady.contract.Result;
import dev.steady.service.application.port.out.TradingEngine;
import java.net.http.HttpClient;
import java.time.Duration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
class HttpTradingEngine implements TradingEngine {
    private final RestClient client;

    HttpTradingEngine(@Value("${engine.url:http://localhost:8081}") String url) {
        var http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3)).build();
        var factory = new JdkClientHttpRequestFactory(http);
        factory.setReadTimeout(Duration.ofSeconds(30));
        client = RestClient.builder().baseUrl(url).requestFactory(factory).build();
    }

    @Override
    public Result run(Backtest request) {
        return client.post().uri("/simulations").body(request).retrieve()
                .onStatus(status -> status.value() == 422, (req, response) -> {
                    throw new IllegalArgumentException("실행 기간을 확인하세요.");
                })
                .requiredBody(Result.class);
    }
}
