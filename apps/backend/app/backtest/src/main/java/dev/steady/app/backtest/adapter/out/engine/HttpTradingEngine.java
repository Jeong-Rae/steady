package dev.steady.app.backtest.adapter.out.engine;

import dev.steady.app.backtest.adapter.out.engine.dto.SimulationRequest;
import dev.steady.app.backtest.adapter.out.engine.dto.SimulationResponse;
import dev.steady.app.backtest.application.port.out.BacktestEngineUnavailableException;
import dev.steady.app.backtest.application.port.out.TradingEngine;
import dev.steady.app.backtest.domain.backtest.AvailableInstrument;
import dev.steady.app.backtest.domain.backtest.Backtest;
import dev.steady.app.backtest.domain.backtest.UnavailableTradingPeriodException;
import dev.steady.app.backtest.domain.result.BacktestResult;
import dev.steady.app.backtest.domain.shared.InvalidBacktestException;
import java.util.List;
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
    public List<AvailableInstrument> instruments() {
        var requestId = UUID.randomUUID();
        try {
            return client.get().uri("/simulations/instruments")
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
                throw new UnavailableTradingPeriodException(periodReason(problemCode(exception)));
            }
            if (HttpStatus.BAD_REQUEST.isSameCodeAs(exception.getStatusCode())
                    && InvalidBacktestException.Reason.UNSUPPORTED_SYMBOL.name().equals(problemCode(exception))) {
                throw new InvalidBacktestException(InvalidBacktestException.Reason.UNSUPPORTED_SYMBOL);
            }
            throw new BacktestEngineUnavailableException(requestId, exception);
        } catch (RestClientException exception) {
            throw new BacktestEngineUnavailableException(requestId, exception);
        }
    }

    private String problemCode(HttpClientErrorException exception) {
        try {
            var problem = exception.getResponseBodyAs(JsonNode.class);
            return problem == null ? "" : problem.path("code").asString("");
        } catch (RestClientException ignored) {
            return "";
        }
    }

    private UnavailableTradingPeriodException.Reason periodReason(String code) {
        try {
            return UnavailableTradingPeriodException.Reason.valueOf(code);
        } catch (IllegalArgumentException ignored) {
            return UnavailableTradingPeriodException.Reason.UNAVAILABLE_PERIOD;
        }
    }
}
