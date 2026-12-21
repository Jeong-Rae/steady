package dev.steady.app.backtest.adapter.in.web;

import dev.steady.app.backtest.domain.InvalidBacktestException;
import dev.steady.app.backtest.domain.UnavailableTradingPeriodException;
import dev.steady.app.backtest.application.port.out.BacktestEngineUnavailableException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice(assignableTypes = BacktestController.class)
class BacktestExceptionHandler {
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
