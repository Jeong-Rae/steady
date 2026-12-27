package dev.steady.app.backtest.adapter.out;

import dev.steady.app.backtest.domain.Backtest;
import dev.steady.app.backtest.adapter.http.BacktestRequest;
import dev.steady.app.backtest.adapter.http.BacktestResponse;
import dev.steady.app.backtest.domain.BacktestResult;
import dev.steady.app.backtest.domain.UnavailableTradingPeriodException;
import dev.steady.app.backtest.application.port.out.BacktestEngineUnavailableException;
import dev.steady.app.backtest.application.port.out.TradingEngine;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

@Component
@RequiredArgsConstructor
class HttpTradingEngine implements TradingEngine {
    private final RestClient client;

    @Override
    public BacktestResult simulate(Backtest backtest) {
        var request = BacktestRequest.from(backtest);
        try {
            var response = client.post().uri("/simulations").body(request).retrieve()
                    .onStatus(HttpStatus.UNPROCESSABLE_CONTENT::isSameCodeAs, (_, _) -> {
                        throw new UnavailableTradingPeriodException("실행 기간을 확인하세요.");
                    })
                    .requiredBody(BacktestResponse.class);

            return response.toResult();
        } catch (RestClientException exception) {
            throw new BacktestEngineUnavailableException(exception);
        }
    }
}
