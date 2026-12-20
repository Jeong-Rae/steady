package dev.steady.service.adapter.in.web;

import dev.steady.contract.BacktestRequest;
import dev.steady.contract.BacktestResponse;
import dev.steady.contract.InvalidBacktestException;
import dev.steady.contract.UnavailableTradingPeriodException;
import dev.steady.service.application.port.in.RunBacktest;
import dev.steady.service.application.port.out.BacktestEngineUnavailableException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
class BacktestController {
    private final RunBacktest backtests;

    BacktestController(RunBacktest backtests) {
        this.backtests = backtests;
    }

    @PostMapping("/api/backtests")
    BacktestResponse run(@RequestBody BacktestRequest request) {
        var backtest = request.toBacktest();
        var result = switch (request.strategy()) {
            case BUY_AND_HOLD -> backtests.buyAndHold(backtest);
            case SMA_CROSSOVER -> backtests.smaCrossover(backtest, request.toMovingAveragePeriods());
        };

        return BacktestResponse.from(result);
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, InvalidBacktestException.class})
    ProblemDetail handleInvalidRequest() {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "백테스트 요청 형식과 입력값을 확인하세요.");
    }

    @ExceptionHandler(UnavailableTradingPeriodException.class)
    ProblemDetail handleUnavailableTradingPeriod() {
        return ProblemDetail.forStatusAndDetail(HttpStatus.UNPROCESSABLE_CONTENT,
                "실행 기간의 일봉 또는 이동평균 선행 데이터가 부족합니다.");
    }

    @ExceptionHandler(BacktestEngineUnavailableException.class)
    ProblemDetail handleEngineUnavailable() {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_GATEWAY, "Trading Engine 응답을 받을 수 없습니다.");
    }
}
