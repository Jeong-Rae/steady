package dev.steady.engine.adapter.in.web;

import dev.steady.engine.domain.Backtest;
import dev.steady.engine.domain.BacktestResult;
import dev.steady.engine.application.port.in.RunBacktestUsecase;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@DisplayName("/simulations 요청과 응답")
class BacktestControllerTest {
    private final RunBacktestUsecase backtests = mock(RunBacktestUsecase.class);
    private final MockMvc investor = MockMvcBuilders.standaloneSetup(new BacktestController(backtests))
            .setControllerAdvice(new BacktestExceptionHandler())
            .build();

    @Test
    void 초기_투자금_1억_원을_전달한다() throws Exception {
        when(backtests.run(any())).thenAnswer(invocation -> {
            Backtest input = invocation.getArgument(0);
            return new BacktestResult(input.symbol(), "KRW", input.initialCash(), 0, 0, List.of(), List.of());
        });
        var request = """
                {"symbol":"005930","strategy":"BUY_AND_HOLD","start":"2024-04-22",
                 "end":"2024-04-23","initialCash":100000000}
                """;


        investor.perform(post("/simulations").contentType("application/json").content(request))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.finalEquity").value(100_000_000));
    }

    @Test
    void 초기_투자금이_1억_원을_넘으면_거부한다() throws Exception {
        var request = """
                {"symbol":"005930","strategy":"BUY_AND_HOLD","start":"2024-04-22",
                 "end":"2024-04-23","initialCash":100000001}
                """;


        investor.perform(post("/simulations").contentType("application/json").content(request))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.code").value("INVALID_CASH"));
    }

    @Test
    void 단기와_장기_기간이_같으면_거부한다() throws Exception {
        var request = """
                {"symbol":"005930","strategy":"SMA_CROSSOVER","start":"2024-04-22",
                 "end":"2024-04-23","initialCash":500,"shortPeriod":5,"longPeriod":5}
                """;


        investor.perform(post("/simulations").contentType("application/json").content(request))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.code").value("INVALID_PERIODS"));
    }

    @Test
    void 내부_오류의_파일_경로는_응답에서_제외한다() throws Exception {
        when(backtests.run(any())).thenThrow(new IllegalStateException("/private/prices.csv"));
        var request = """
                {"symbol":"005930","strategy":"BUY_AND_HOLD","start":"2024-04-22",
                 "end":"2024-04-23","initialCash":100000}
                """;


        investor.perform(post("/simulations")
                        .header("X-Request-Id", "d530225c-7ce3-453b-b114-f76a59566ad7")
                        .contentType("application/json").content(request))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.requestId").value("d530225c-7ce3-453b-b114-f76a59566ad7"))
                .andExpect(jsonPath("$.code").value("SIMULATION_FAILED"))
                .andExpect(jsonPath("$.detail").value("백테스트를 완료할 수 없습니다."));
    }
}
