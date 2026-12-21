package dev.steady.service.adapter.out;

import dev.steady.contract.Backtest;
import dev.steady.contract.BacktestRequest;
import dev.steady.contract.BacktestResponse;
import dev.steady.contract.BacktestResult;
import dev.steady.contract.MovingAveragePeriods;
import dev.steady.contract.UnavailableTradingPeriodException;
import dev.steady.service.application.port.out.BacktestEngineUnavailableException;
import dev.steady.service.application.port.out.TradingEngine;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

@Component
class HttpTradingEngine implements TradingEngine {
    private final RestClient client;

    HttpTradingEngine(RestClient client) {
        this.client = client;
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
