package dev.steady.app.backtest.adapter.in.web;

import dev.steady.app.backtest.application.port.in.RunBacktestUsecase;
import dev.steady.app.backtest.domain.Backtest;
import dev.steady.app.backtest.domain.BacktestResult;
import dev.steady.app.backtest.domain.Candle;
import dev.steady.app.backtest.domain.EquityPoint;
import dev.steady.app.backtest.domain.Fill;
import dev.steady.app.backtest.domain.UnavailableTradingPeriodException;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import tools.jackson.databind.SerializationFeature;
import tools.jackson.databind.json.JsonMapper;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.asyncDispatch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@DisplayName("/api/backtests 요청과 응답")
class BacktestControllerTest {
    private final RunBacktestUsecase backtests = mock(RunBacktestUsecase.class);
    private final JsonMapper json = JsonMapper.builder().enable(SerializationFeature.INDENT_OUTPUT).build();
    private final MockMvc investor = MockMvcBuilders
            .standaloneSetup(new BacktestController(backtests, new NdjsonStream(json)))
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


        investor.perform(post("/api/backtests").contentType("application/json").content(request))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.finalEquity").value(100_000_000));
    }

    @Test
    void 초기_투자금이_1억_원을_넘으면_거부한다() throws Exception {
        var request = """
                {"symbol":"005930","strategy":"BUY_AND_HOLD","start":"2024-04-22",
                 "end":"2024-04-23","initialCash":100000001}
                """;


        investor.perform(post("/api/backtests").contentType("application/json").content(request))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.code").value("INVALID_CASH"))
                .andExpect(jsonPath("$.action").value("EDIT_CASH"));
    }

    @Test
    void 단기와_장기_기간이_같으면_거부한다() throws Exception {
        var request = """
                {"symbol":"005930","strategy":"SMA_CROSSOVER","start":"2024-04-22",
                 "end":"2024-04-23","initialCash":500,"shortPeriod":5,"longPeriod":5}
                """;


        investor.perform(post("/api/backtests").contentType("application/json").content(request))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.code").value("INVALID_PERIODS"))
                .andExpect(jsonPath("$.action").value("EDIT_PERIODS"));
    }

    @Test
    void 거래일별로_새로운_평가액과_체결을_보내고_마지막에_완료를_알린다() throws Exception {
        var date = LocalDate.parse("2024-04-22");
        var first = new EquityPoint(new Candle(date, 100, 100, 90, 90, 1), 90);
        var second = new EquityPoint(new Candle(date.plusDays(1), 90, 110, 90, 110, 1), 110);
        var buy = new Fill(date, Fill.Side.BUY, 100, 1);
        when(backtests.run(any())).thenReturn(new BacktestResult("005930", "KRW", 110, 0.1, 0.1,
                List.of(first, second), List.of(buy)));
        var request = """
                {"symbol":"005930","strategy":"BUY_AND_HOLD","start":"2024-04-22",
                 "end":"2024-04-23","initialCash":100}
                """;


        var run = investor.perform(post("/api/backtests/stream").contentType("application/json")
                .content(request)).andReturn();
        var response = investor.perform(asyncDispatch(run)).andExpect(status().isOk()).andReturn().getResponse();


        assertThat(response.getContentType()).startsWith("application/x-ndjson");
        assertThat(response.getContentAsString()).endsWith("\n");
        var steps = response.getContentAsString().lines().map(json::readTree).toList();
        assertThat(steps).hasSize(2);
        assertThat(steps.getFirst().get("complete").asBoolean()).isFalse();
        assertThat(steps.getFirst().get("maxDrawdown").asDouble()).isEqualTo(0.1);
        assertThat(steps.getFirst().get("cumulativeReturn").asDouble()).isEqualTo(-0.1);
        assertThat(steps.getFirst().get("fills").size()).isOne();
        assertThat(steps.getLast().get("fills").size()).isZero();
        assertThat(steps.getLast().get("series").size()).isOne();
        assertThat(steps.getLast().get("finalEquity").asLong()).isEqualTo(110);
        assertThat(steps.getLast().get("complete").asBoolean()).isTrue();
    }

    @Test
    void 선행_일봉이_부족하면_스트림_시작_전에_시작일_변경을_제안한다() throws Exception {
        when(backtests.run(any())).thenThrow(new UnavailableTradingPeriodException(
                UnavailableTradingPeriodException.Reason.INSUFFICIENT_WARMUP));
        var request = """
                {"symbol":"005930","strategy":"SMA_CROSSOVER","start":"2021-12-20",
                 "end":"2022-01-10","initialCash":100000,"shortPeriod":5,"longPeriod":20}
                """;


        investor.perform(post("/api/backtests/stream").contentType("application/json").content(request))
                .andExpect(status().is(422))
                .andExpect(jsonPath("$.code").value("INSUFFICIENT_WARMUP"))
                .andExpect(jsonPath("$.action").value("DELAY_START"))
                .andExpect(jsonPath("$.suggestion").isNotEmpty());
    }
}
