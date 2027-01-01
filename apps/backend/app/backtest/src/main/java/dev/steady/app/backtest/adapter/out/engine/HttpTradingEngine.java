package dev.steady.app.backtest.adapter.out.engine;

import dev.steady.app.backtest.adapter.out.engine.dto.SimulationRequest;
import dev.steady.app.backtest.adapter.out.engine.dto.SimulationResponse;
import dev.steady.app.backtest.application.port.out.BacktestEngineUnavailableException;
import dev.steady.app.backtest.application.port.out.ExchangeRateClient;
import dev.steady.app.backtest.application.port.out.TradingEngine;
import dev.steady.app.backtest.domain.backtest.AvailableInstrument;
import dev.steady.app.backtest.domain.backtest.InvestmentConditions;
import dev.steady.app.backtest.domain.backtest.UnavailableTradingPeriodException;
import dev.steady.app.backtest.domain.result.InvestmentResult;
import dev.steady.app.backtest.domain.shared.InvalidInvestmentConditionsException;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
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
    private final ExchangeRateClient rates;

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
    public InvestmentResult calculate(InvestmentConditions conditions) {
        var request = SimulationRequest.from(conditions, conditions.currency() == null ? null : rates.wonPerDollar());
        var requestId = UUID.randomUUID();
        try {
            var response = client.post().uri("/simulations")
                    .header("X-Request-Id", requestId.toString())
                    .body(request).retrieve()
                    .requiredBody(SimulationResponse.class);

            return response.toResult();
        } catch (HttpClientErrorException exception) {
            if (HttpStatus.UNPROCESSABLE_CONTENT.isSameCodeAs(exception.getStatusCode())) {
                var problem = readProblem(exception);
                var reason = periodReason(problem.path("code").asString(""));
                throw new UnavailableTradingPeriodException(reason, warmup(problem.path("warmup")));
            }
            if (HttpStatus.BAD_REQUEST.isSameCodeAs(exception.getStatusCode())
                    && InvalidInvestmentConditionsException.Reason.UNSUPPORTED_SYMBOL.name().equals(readProblem(exception).path("code").asString(""))) {
                throw new InvalidInvestmentConditionsException(InvalidInvestmentConditionsException.Reason.UNSUPPORTED_SYMBOL);
            }
            throw new BacktestEngineUnavailableException(requestId, exception);
        } catch (RestClientException exception) {
            throw new BacktestEngineUnavailableException(requestId, exception);
        }
    }

    private JsonNode readProblem(HttpClientErrorException exception) {
        try {
            var problem = exception.getResponseBodyAs(JsonNode.class);
            if (problem != null) {
                return problem;
            }
        } catch (RestClientException ignored) {
            // 엔진이 오류 본문을 보내지 않으면 HTTP 상태로 처리합니다.
        }
        return tools.jackson.databind.node.MissingNode.getInstance();
    }

    private UnavailableTradingPeriodException.Warmup warmup(JsonNode node) {
        int availableDays = node.path("availableDays").asInt(-1);
        if (availableDays < 0) {
            return null;
        }
        var earliestStart = node.path("earliestStart").asString("");
        try {
            return new UnavailableTradingPeriodException.Warmup(availableDays,
                    earliestStart.isEmpty() ? null : LocalDate.parse(earliestStart));
        } catch (DateTimeParseException ignored) {
            return null;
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
