package dev.steady.service.adapter.in.web;

import dev.steady.contract.Backtest;
import dev.steady.contract.Result;
import dev.steady.service.application.port.in.RunBacktest;
import org.springframework.web.client.RestClientException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.*;

@RestController
class BacktestController {
    private final RunBacktest backtests;

    BacktestController(RunBacktest backtests) {
        this.backtests = backtests;
    }

    @PostMapping("/api/backtests")
    Result run(@RequestBody Backtest request) {
        return backtests.run(request);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    ProblemDetail invalidRequest() {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "백테스트 요청 형식과 입력값을 확인하세요.");
    }

    @ExceptionHandler(IllegalArgumentException.class)
    ProblemDetail unavailablePeriod() {
        return ProblemDetail.forStatusAndDetail(HttpStatus.UNPROCESSABLE_CONTENT, "실행 기간의 일봉 또는 이동평균 선행 데이터가 부족합니다.");
    }

    @ExceptionHandler(RestClientException.class)
    ProblemDetail engineFailure() {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_GATEWAY, "Trading Engine 응답을 받을 수 없습니다.");
    }
}
