package dev.steady.service.adapter.out;

import dev.steady.contract.Backtest;
import dev.steady.contract.BacktestRequest;
import dev.steady.contract.BacktestResponse;
import dev.steady.contract.BacktestResult;
import dev.steady.contract.MovingAveragePeriods;
import dev.steady.contract.UnavailableTradingPeriodException;
import dev.steady.service.application.port.out.BacktestEngineUnavailableException;
import dev.steady.service.application.port.out.TradingEngine;
import java.net.http.HttpClient;
import java.time.Duration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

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
    public BacktestResult buyAndHold(Backtest backtest) {
        return simulate(BacktestRequest.buyAndHold(backtest));
    }

    @Override
    public BacktestResult smaCrossover(Backtest backtest, MovingAveragePeriods periods) {
        return simulate(BacktestRequest.smaCrossover(backtest, periods));
    }

    private BacktestResult simulate(BacktestRequest request) {
        try {
            var response = client.post().uri("/simulations").body(request).retrieve()
                    .onStatus(status -> status.value() == 422, (outgoing, incoming) -> {
                        throw new UnavailableTradingPeriodException("실행 기간을 확인하세요.");
                    })
                    .requiredBody(BacktestResponse.class);

            return response.toResult();
        } catch (RestClientException exception) {
            throw new BacktestEngineUnavailableException(exception);
        }
    }
}
