package dev.steady.engine.adapter.in.web.handler;

import dev.steady.engine.adapter.in.web.controller.BacktestController;
import dev.steady.engine.domain.marketdata.UnavailableTradingPeriodException;
import dev.steady.engine.domain.shared.InvalidInvestmentConditionsException;
import jakarta.servlet.http.HttpServletRequest;
import java.util.UUID;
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
        return problem(HttpStatus.BAD_REQUEST, "MALFORMED_REQUEST", "투자 조건을 읽지 못했어요.");
    }

    @ExceptionHandler(InvalidInvestmentConditionsException.class)
    public ProblemDetail handleInvalidRequest(InvalidInvestmentConditionsException error) {
        return problem(HttpStatus.BAD_REQUEST, error.reason().name(), error.getMessage());
    }

    @ExceptionHandler(UnavailableTradingPeriodException.class)
    public ProblemDetail handleUnavailableTradingPeriod(UnavailableTradingPeriodException error) {
        var response = problem(HttpStatus.UNPROCESSABLE_CONTENT, error.reason().name(), error.getMessage());
        if (error.warmup() != null) {
            response.setProperty("warmup", error.warmup());
        }
        return response;
    }

    @ExceptionHandler(RuntimeException.class)
    public ProblemDetail handleSimulationFailure(RuntimeException error, HttpServletRequest request) {
        var requestId = requestId(request);
        log.error("POST /simulations 투자 결과 계산 실패 requestId={}", requestId, error);
        var problem = problem(HttpStatus.INTERNAL_SERVER_ERROR, "SIMULATION_FAILED", "투자 결과를 계산하지 못했어요.");
        problem.setProperty("requestId", requestId);
        return problem;
    }

    private UUID requestId(HttpServletRequest request) {
        var value = request.getHeader("X-Request-Id");
        if (value == null) {
            return UUID.randomUUID();
        }
        try {
            return UUID.fromString(value);
        } catch (IllegalArgumentException ignored) {
            return UUID.randomUUID();
        }
    }

    private ProblemDetail problem(HttpStatus status, String code, String detail) {
        var problem = ProblemDetail.forStatusAndDetail(status, detail);
        problem.setProperty("code", code);
        return problem;
    }
}
