package dev.steady.engine.adapter.in.web;

import dev.steady.engine.domain.InvalidBacktestException;
import dev.steady.engine.domain.UnavailableTradingPeriodException;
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
}
