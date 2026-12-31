package dev.steady.app.backtest.adapter.in.web.handler;

import dev.steady.app.backtest.adapter.in.web.controller.BacktestController;
import dev.steady.app.backtest.application.port.out.BacktestEngineUnavailableException;
import dev.steady.app.backtest.domain.backtest.UnavailableTradingPeriodException;
import dev.steady.app.backtest.domain.shared.InvalidInvestmentConditionsException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice(assignableTypes = BacktestController.class)
public class BacktestExceptionHandler {
    private static final Logger log = LoggerFactory.getLogger(BacktestExceptionHandler.class);

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ProblemDetail handleMalformedRequest() {
        return problem(HttpStatus.BAD_REQUEST, "MALFORMED_REQUEST", "투자 조건을 읽지 못했어요.",
                Recovery.CHECK_SETTINGS);
    }

    @ExceptionHandler(InvalidInvestmentConditionsException.class)
    public ProblemDetail handleInvalidRequest(InvalidInvestmentConditionsException error) {
        return problem(HttpStatus.BAD_REQUEST, error.reason().name(), error.getMessage(),
                Recovery.forInput(error.reason()));
    }

    @ExceptionHandler(UnavailableTradingPeriodException.class)
    public ProblemDetail handleUnavailableTradingPeriod(UnavailableTradingPeriodException error) {
        var response = problem(HttpStatus.UNPROCESSABLE_CONTENT, error.reason().name(), error.getMessage(),
                Recovery.forPeriod(error.reason()));
        if (error.warmup() != null) {
            response.setProperty("warmup", error.warmup());
        }
        return response;
    }

    @ExceptionHandler(BacktestEngineUnavailableException.class)
    public ProblemDetail handleEngineUnavailable(BacktestEngineUnavailableException error) {
        log.error("거래 엔진 호출 실패 requestId={}", error.requestId(), error);
        var problem = problem(HttpStatus.BAD_GATEWAY, "ENGINE_UNAVAILABLE", "계산 중에 일시적인 문제가 생겼어요.",
                Recovery.RETRY);
        problem.setProperty("requestId", error.requestId());
        return problem;
    }

    private ProblemDetail problem(HttpStatus status, String code, String detail, Recovery recovery) {
        var problem = ProblemDetail.forStatusAndDetail(status, detail);
        problem.setProperty("code", code);
        problem.setProperty("action", recovery.name());
        problem.setProperty("suggestion", recovery.suggestion());
        return problem;
    }
}
