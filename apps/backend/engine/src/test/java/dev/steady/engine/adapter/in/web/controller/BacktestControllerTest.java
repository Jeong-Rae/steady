package dev.steady.engine.adapter.in.web.controller;

import static dev.steady.engine.adapter.in.web.controller.BacktestDocumentation.problemFields;
import static dev.steady.engine.adapter.in.web.controller.BacktestDocumentation.requestFieldsForStrategy;
import static dev.steady.engine.adapter.in.web.controller.BacktestDocumentation.resultFields;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.restdocs.mockmvc.MockMvcRestDocumentation.document;
import static org.springframework.restdocs.mockmvc.MockMvcRestDocumentation.documentationConfiguration;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import dev.steady.engine.adapter.in.web.handler.BacktestExceptionHandler;
import dev.steady.engine.application.port.in.RunSimulationUsecase;
import dev.steady.engine.domain.marketdata.UnavailableTradingPeriodException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.http.MediaType;
import org.springframework.restdocs.RestDocumentationContextProvider;
import org.springframework.restdocs.RestDocumentationExtension;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

@ExtendWith(RestDocumentationExtension.class)
@DisplayName("/simulations 요청과 응답")
class BacktestControllerTest {
    private final RunSimulationUsecase backtests = mock(RunSimulationUsecase.class);
    private MockMvc mvc;

    @BeforeEach
    void setUp(RestDocumentationContextProvider documentation) {
        mvc = MockMvcBuilders.standaloneSetup(new BacktestController(backtests))
                .setControllerAdvice(new BacktestExceptionHandler())
                .apply(documentationConfiguration(documentation))
                .build();
    }

    @Test
    void 초기_투자금_상한인_1억_원을_입력_포트에_전달한다() throws Exception {
        when(backtests.run(any())).thenReturn(BacktestFixtures.twoTradingDays());
        var request = """
                {"symbol":"005930","strategy":"BUY_AND_HOLD","start":"2024-04-22",
                 "end":"2024-04-23","initialCash":100000000}
                """;


        mvc.perform(post("/simulations").contentType(MediaType.APPLICATION_JSON).content(request))
                .andExpect(status().isOk());


        verify(backtests).run(argThat(input -> input.initialCash() == 100_000_000));
    }

    @Test
    void 매수_후_보유_요청에_일별_평가와_체결을_반환한다() throws Exception {
        when(backtests.run(any())).thenReturn(BacktestFixtures.twoTradingDays());
        var request = """
                {"symbol":"005930","strategy":"BUY_AND_HOLD","start":"2024-04-22",
                 "end":"2024-04-23","initialCash":100}
                """;


        mvc.perform(post("/simulations").contentType(MediaType.APPLICATION_JSON).content(request))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.finalEquity").value(110))
                .andExpect(jsonPath("$.series[1].equity").value(110))
                .andExpect(jsonPath("$.fills[0].quantity").value(1))
                .andDo(document("buy-and-hold", requestFieldsForStrategy(), resultFields()));
    }

    @Test
    void 초기_투자금이_1억_원을_넘으면_거부한다() throws Exception {
        var request = """
                {"symbol":"005930","strategy":"BUY_AND_HOLD","start":"2024-04-22",
                 "end":"2024-04-23","initialCash":100000001}
                """;


        mvc.perform(post("/simulations").contentType(MediaType.APPLICATION_JSON).content(request))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.code").value("INVALID_CASH"))
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andDo(document("invalid-cash", requestFieldsForStrategy(), problemFields()));
    }

    @Test
    void 단기와_장기_기간이_같으면_거부한다() throws Exception {
        var request = """
                {"symbol":"005930","strategy":"SMA_CROSSOVER","start":"2024-04-22",
                 "end":"2024-04-23","initialCash":500,"shortPeriod":5,"longPeriod":5}
                """;


        mvc.perform(post("/simulations").contentType(MediaType.APPLICATION_JSON).content(request))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.code").value("INVALID_PERIODS"))
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andDo(document("invalid-periods", requestFieldsForStrategy(), problemFields()));
    }

    @Test
    void 내부_오류의_파일_경로는_응답에서_제외한다() throws Exception {
        when(backtests.run(any())).thenThrow(new IllegalStateException("/private/prices.csv"));
        var request = """
                {"symbol":"005930","strategy":"BUY_AND_HOLD","start":"2024-04-22",
                 "end":"2024-04-23","initialCash":100000}
                """;


        mvc.perform(post("/simulations")
                        .header("X-Request-Id", "d530225c-7ce3-453b-b114-f76a59566ad7")
                        .contentType(MediaType.APPLICATION_JSON).content(request))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.requestId").value("d530225c-7ce3-453b-b114-f76a59566ad7"))
                .andExpect(jsonPath("$.code").value("SIMULATION_FAILED"))
                .andExpect(jsonPath("$.detail").value("백테스트를 완료할 수 없습니다."))
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andDo(document("simulation-failure", requestFieldsForStrategy(), problemFields()));
    }

    @Test
    void 선행_일봉이_부족하면_기간_오류를_반환한다() throws Exception {
        when(backtests.run(any())).thenThrow(new UnavailableTradingPeriodException(
                UnavailableTradingPeriodException.Reason.INSUFFICIENT_WARMUP));
        var request = """
                {"symbol":"005930","strategy":"SMA_CROSSOVER","start":"2024-04-22",
                 "end":"2024-04-23","initialCash":100,"shortPeriod":5,"longPeriod":20}
                """;


        mvc.perform(post("/simulations").contentType(MediaType.APPLICATION_JSON).content(request))
                .andExpect(status().is(422))
                .andExpect(jsonPath("$.status").value(422))
                .andExpect(jsonPath("$.code").value("INSUFFICIENT_WARMUP"))
                .andDo(document("warmup", requestFieldsForStrategy(), problemFields()));
    }
}
