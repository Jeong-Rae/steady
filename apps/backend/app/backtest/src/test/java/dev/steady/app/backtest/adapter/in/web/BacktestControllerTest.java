package dev.steady.app.backtest.adapter.in.web;

import dev.steady.app.backtest.domain.Backtest;
import dev.steady.app.backtest.domain.BacktestResult;
import dev.steady.app.backtest.application.port.in.RunBacktestUsecase;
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

@DisplayName("/api/backtests 요청과 응답")
class BacktestControllerTest {
    private final RunBacktestUsecase backtests = mock(RunBacktestUsecase.class);
    private final MockMvc investor = MockMvcBuilders.standaloneSetup(new BacktestController(backtests))
            .setControllerAdvice(new BacktestExceptionHandler())
            .build();

    @Test
    void 투자자가_지정한_초기_투자금을_전달한다() throws Exception {
        when(backtests.run(any())).thenAnswer(invocation -> {
            Backtest input = invocation.getArgument(0);
            return new BacktestResult(input.symbol(), "KRW", input.initialCash(), 0, 0, List.of(), List.of());
        });
        var request = """
                {"symbol":"005930","strategy":"BUY_AND_HOLD","start":"2024-04-22",
                 "end":"2024-04-23","initialCash":500}
                """;


        investor.perform(post("/api/backtests").contentType("application/json").content(request))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.finalEquity").value(500));
    }

    @Test
    void 단기와_장기_기간이_같으면_거부한다() throws Exception {
        var request = """
                {"symbol":"005930","strategy":"SMA_CROSSOVER","start":"2024-04-22",
                 "end":"2024-04-23","initialCash":500,"shortPeriod":5,"longPeriod":5}
                """;


        investor.perform(post("/api/backtests").contentType("application/json").content(request))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }
}
