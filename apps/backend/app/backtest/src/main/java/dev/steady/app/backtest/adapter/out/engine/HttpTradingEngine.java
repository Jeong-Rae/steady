package dev.steady.app.backtest.adapter.out.engine;

import dev.steady.app.backtest.adapter.out.engine.dto.SimulationRequest;
import dev.steady.app.backtest.adapter.out.engine.dto.SimulationResponse;
import dev.steady.app.backtest.application.port.out.BacktestEngineUnavailableException;
import dev.steady.app.backtest.application.port.out.TradingEngine;
import dev.steady.app.backtest.domain.backtest.Backtest;
import dev.steady.app.backtest.domain.backtest.TradingDates;
import dev.steady.app.backtest.domain.backtest.UnavailableTradingPeriodException;
import dev.steady.app.backtest.domain.result.BacktestResult;
import java.util.Map;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import tools.jackson.databind.JsonNode;

@Component
@RequiredArgsConstructor
class HttpTradingEngine implements TradingEngine {
    private final RestClient client;

    @Override
    public Map<String, TradingDates> tradingDates() {
        var requestId = UUID.randomUUID();
        try {
            return client.get().uri("/simulations/trading-dates")
                    .header("X-Request-Id", requestId.toString())
                    .retrieve().requiredBody(new ParameterizedTypeReference<>() {});
        } catch (RestClientException exception) {
            throw new BacktestEngineUnavailableException(requestId, exception);
        }
    }

    @Override
    public BacktestResult simulate(Backtest backtest) {
        var request = SimulationRequest.from(backtest);
        var requestId = UUID.randomUUID();
        try {
            var response = client.post().uri("/simulations")
                    .header("X-Request-Id", requestId.toString())
                    .body(request).retrieve()
                    .requiredBody(SimulationResponse.class);

            return response.toResult();
        } catch (HttpClientErrorException exception) {
            if (HttpStatus.UNPROCESSABLE_CONTENT.isSameCodeAs(exception.getStatusCode())) {
                throw new UnavailableTradingPeriodException(periodReason(exception));
            }
            throw new BacktestEngineUnavailableException(requestId, exception);
        } catch (RestClientException exception) {
            throw new BacktestEngineUnavailableException(requestId, exception);
        }
    }

    private UnavailableTradingPeriodException.Reason periodReason(HttpClientErrorException exception) {
        try {
            var problem = exception.getResponseBodyAs(JsonNode.class);
            if (problem != null) {
                return UnavailableTradingPeriodException.Reason.valueOf(problem.path("code").asString(""));
            }
        } catch (RestClientException | IllegalArgumentException ignored) {
            // 이전 엔진과 알 수 없는 오류 코드도 기간 오류로 처리합니다.
        }
        return UnavailableTradingPeriodException.Reason.UNAVAILABLE_PERIOD;
    }
}
