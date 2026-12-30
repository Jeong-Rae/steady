package dev.steady.engine.adapter.in.web.handler;

import dev.steady.engine.adapter.in.web.controller.BacktestController;
import dev.steady.engine.domain.marketdata.UnavailableTradingPeriodException;
import dev.steady.engine.domain.shared.InvalidBacktestException;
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
        return problem(HttpStatus.BAD_REQUEST, "MALFORMED_REQUEST", "백테스트 요청 형식을 읽을 수 없습니다.");
    }

    @ExceptionHandler(InvalidBacktestException.class)
    public ProblemDetail handleInvalidRequest(InvalidBacktestException error) {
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
        log.error("POST /simulations 백테스트 실행 실패 requestId={}", requestId, error);
        var problem = problem(HttpStatus.INTERNAL_SERVER_ERROR, "SIMULATION_FAILED", "백테스트를 완료할 수 없습니다.");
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
