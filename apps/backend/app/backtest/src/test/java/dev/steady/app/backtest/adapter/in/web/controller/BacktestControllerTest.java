package dev.steady.app.backtest.adapter.in.web.controller;

import static dev.steady.app.backtest.adapter.in.web.controller.BacktestDocumentation.problemFields;
import static dev.steady.app.backtest.adapter.in.web.controller.BacktestDocumentation.requestFieldsForStrategy;
import static dev.steady.app.backtest.adapter.in.web.controller.BacktestDocumentation.resultFields;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.restdocs.mockmvc.MockMvcRestDocumentation.document;
import static org.springframework.restdocs.mockmvc.MockMvcRestDocumentation.documentationConfiguration;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.asyncDispatch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.annotation.JsonInclude;
import dev.steady.app.backtest.adapter.in.web.dto.BacktestRequest;
import dev.steady.app.backtest.adapter.in.web.handler.BacktestExceptionHandler;
import dev.steady.app.backtest.adapter.in.web.stream.NdjsonStream;
import dev.steady.app.backtest.application.port.in.CalculateInvestmentResultUsecase;
import dev.steady.app.backtest.application.port.out.BacktestEngineUnavailableException;
import dev.steady.app.backtest.domain.backtest.AvailableInstrument;
import dev.steady.app.backtest.domain.backtest.RecurringContribution;
import dev.steady.app.backtest.domain.backtest.UnavailableTradingPeriodException;
import dev.steady.app.backtest.domain.result.Fill;
import dev.steady.app.backtest.domain.strategy.Strategy;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.http.MediaType;
import org.springframework.restdocs.RestDocumentationContextProvider;
import org.springframework.restdocs.RestDocumentationExtension;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import tools.jackson.databind.SerializationFeature;
import tools.jackson.databind.json.JsonMapper;

@ExtendWith(RestDocumentationExtension.class)
@DisplayName("/api/backtests 요청과 응답")
class BacktestControllerTest {
    private final CalculateInvestmentResultUsecase calculations = mock(CalculateInvestmentResultUsecase.class);
    private final JsonMapper json = JsonMapper.builder()
            .changeDefaultPropertyInclusion(inclusion -> inclusion.withValueInclusion(JsonInclude.Include.NON_NULL))
            .enable(SerializationFeature.INDENT_OUTPUT)
            .build();
    private MockMvc mvc;

    @BeforeEach
    void setUp(RestDocumentationContextProvider documentation) {
        mvc = MockMvcBuilders.standaloneSetup(new BacktestController(calculations, new NdjsonStream(json)))
                .setControllerAdvice(new BacktestExceptionHandler())
                .apply(documentationConfiguration(documentation))
                .build();
    }

    @Test
    void 선택할_수_있는_종목의_이름과_통화_일봉_범위를_반환한다() throws Exception {
        when(calculations.instruments()).thenReturn(List.of(
                new AvailableInstrument("VTI", "Vanguard Total Stock Market ETF", "USD",
                        LocalDate.parse("2017-01-03"), LocalDate.parse("2026-12-28"))));


        var response = mvc.perform(get("/api/backtests/instruments"));


        response.andExpect(status().isOk())
                .andExpect(jsonPath("$[0].symbol").value("VTI"))
                .andExpect(jsonPath("$[0].name").value("Vanguard Total Stock Market ETF"))
                .andExpect(jsonPath("$[0].currency").value("USD"))
                .andExpect(jsonPath("$[0].firstDate").value("2017-01-03"))
                .andExpect(jsonPath("$[0].lastDate").value("2026-12-28"));
    }

    @Test
    void 월간_투자_조건을_입력_포트에_전달한다() throws Exception {
        when(calculations.calculate(any())).thenReturn(BacktestFixtures.twoTradingDays());
        var request = new BacktestRequest("005930", Strategy.BUY_AND_HOLD,
                LocalDate.of(2024, 4, 1), LocalDate.of(2024, 4, 30), 100,
                null, null, new BacktestRequest.Contribution(100, RecurringContribution.Frequency.MONTHLY));


        mvc.perform(postJson("/api/backtests", request))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.series[0].totalContributed").value("100"));


        verify(calculations).calculate(argThat(input ->
                input.recurringContribution().frequency() == RecurringContribution.Frequency.MONTHLY));
    }

    @Test
    void 교차_전략에도_정기_납입_조건을_전달한다() throws Exception {
        when(calculations.calculate(any())).thenReturn(BacktestFixtures.twoTradingDays());
        var request = new BacktestRequest("005930", Strategy.SMA_CROSSOVER,
                LocalDate.of(2024, 4, 1), LocalDate.of(2024, 4, 30), 100,
                5, 20, new BacktestRequest.Contribution(10, RecurringContribution.Frequency.DAILY));


        mvc.perform(postJson("/api/backtests", request))
                .andExpect(status().isOk());


        verify(calculations).calculate(argThat(input -> input.recurringContribution().amount() == 10
                && input.strategy().strategy() == Strategy.SMA_CROSSOVER));
    }

    @Test
    void 납입액이_0이면_거부한다() throws Exception {
        var request = new BacktestRequest("005930", Strategy.BUY_AND_HOLD,
                LocalDate.of(2024, 4, 1), LocalDate.of(2024, 4, 30), 100,
                null, null, new BacktestRequest.Contribution(0, RecurringContribution.Frequency.DAILY));


        mvc.perform(postJson("/api/backtests", request))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_CONTRIBUTION"));
    }

    @Test
    void 초기_투자금_상한인_1억_원을_입력_포트에_전달한다() throws Exception {
        when(calculations.calculate(any())).thenReturn(BacktestFixtures.twoTradingDays());
        var request = new BacktestRequest("005930", Strategy.BUY_AND_HOLD,
                LocalDate.of(2024, 4, 22), LocalDate.of(2024, 4, 23), 100_000_000,
                null, null);


        mvc.perform(postJson("/api/backtests", request))
                .andExpect(status().isOk());


        verify(calculations).calculate(argThat(input -> input.initialCash() == 100_000_000));
    }

    @Test
    void 매수_후_보유_요청에_일별_평가와_체결을_반환한다() throws Exception {
        when(calculations.calculate(any())).thenReturn(BacktestFixtures.twoTradingDays());
        var request = new BacktestRequest("005930", Strategy.BUY_AND_HOLD,
                LocalDate.of(2024, 4, 22), LocalDate.of(2024, 4, 23), 100,
                null, null);


        mvc.perform(postJson("/api/backtests", request))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.currency").value("KRW"))
                .andExpect(jsonPath("$.fills[0].price").value("100"))
                .andExpect(jsonPath("$.closingRate.wonPerDollar").value(1375))
                .andExpect(jsonPath("$.finalEquity").value("110"))
                .andExpect(jsonPath("$.series[1].equity").value("110"))
                .andExpect(jsonPath("$.fills[0].quantity").value(1))
                .andDo(document("buy-and-hold", requestFieldsForStrategy(), resultFields()));
    }

    @Test
    void 백테스트_체결을_최신_거래일부터_반환한다() throws Exception {
        var start = LocalDate.of(2024, 4, 22);
        var end = LocalDate.of(2024, 4, 23);
        var buy = new Fill(start, Fill.Side.BUY, BigDecimal.valueOf(100), 1);
        var sell = new Fill(end, Fill.Side.SELL, BigDecimal.valueOf(110), 1);
        when(calculations.calculate(any())).thenReturn(BacktestFixtures.twoTradingDays(buy, sell));
        var request = new BacktestRequest("005930", Strategy.SMA_CROSSOVER, start, end, 100, 5, 20);


        mvc.perform(postJson("/api/backtests", request))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fills[0].date").value(end.toString()))
                .andExpect(jsonPath("$.fills[1].date").value(start.toString()));
    }

    @Test
    void 초기_투자금이_1억_원을_넘으면_거부한다() throws Exception {
        var request = new BacktestRequest("005930", Strategy.BUY_AND_HOLD,
                LocalDate.of(2024, 4, 22), LocalDate.of(2024, 4, 23), 100_000_001,
                null, null);


        mvc.perform(postJson("/api/backtests", request))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.code").value("INVALID_CASH"))
                .andExpect(jsonPath("$.action").value("EDIT_CASH"))
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andDo(document("invalid-cash", requestFieldsForStrategy(), problemFields()));
    }

    @Test
    void 단기와_장기_기간이_같으면_거부한다() throws Exception {
        var request = new BacktestRequest("005930", Strategy.SMA_CROSSOVER,
                LocalDate.of(2024, 4, 22), LocalDate.of(2024, 4, 23), 500,
                5, 5);


        mvc.perform(postJson("/api/backtests", request))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.code").value("INVALID_PERIODS"))
                .andExpect(jsonPath("$.action").value("EDIT_PERIODS"))
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andDo(document("invalid-periods", requestFieldsForStrategy(), problemFields()));
    }

    @Test
    void 거래일별로_새로운_평가액과_체결을_보내고_마지막에_완료를_알린다() throws Exception {
        when(calculations.calculate(any())).thenReturn(BacktestFixtures.twoTradingDays());
        var request = new BacktestRequest("005930", Strategy.BUY_AND_HOLD,
                LocalDate.of(2024, 4, 22), LocalDate.of(2024, 4, 23), 100,
                null, null);


        var run = mvc.perform(postJson("/api/backtests/stream", request)).andReturn();
        var response = mvc.perform(asyncDispatch(run))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_NDJSON))
                .andDo(document("replay", requestFieldsForStrategy()))
                .andReturn().getResponse();


        assertThat(response.getContentAsString()).endsWith("\n");
        var steps = response.getContentAsString().lines().map(json::readTree).toList();
        assertThat(steps).hasSize(2);
        assertThat(steps).extracting(step -> step.get("start").asInt()).containsExactly(0, 1);
        assertThat(steps.getFirst().get("complete").asBoolean()).isFalse();
        assertThat(steps.getFirst().get("maxDrawdown").asDouble()).isEqualTo(0.1);
        assertThat(steps.getFirst().get("cumulativeReturn").asDouble()).isEqualTo(-0.1);
        assertThat(steps.getFirst().get("fills").size()).isOne();
        assertThat(steps.getLast().get("fills").size()).isZero();
        assertThat(steps.getLast().get("series").size()).isOne();
        assertThat(steps).allSatisfy(step -> {
            assertThat(step.get("closingRate").get("wonPerDollar").asInt()).isEqualTo(1375);
            assertThat(step.get("currency").asString()).isEqualTo("KRW");
            assertThat(step.get("finalEquity").isString()).isTrue();
            assertThat(step.at("/series/0/equity").isString()).isTrue();
            assertThat(step.at("/series/0/candle/open").isString()).isTrue();
        });
        assertThat(steps.getFirst().at("/fills/0/price").isString()).isTrue();
        assertThat(steps.getLast().get("finalEquity").asString()).isEqualTo("110");
        assertThat(steps.getLast().get("complete").asBoolean()).isTrue();
    }

    @Test
    void 선행_일봉이_부족하면_스트림_시작_전에_시작일_변경을_제안한다() throws Exception {
        when(calculations.calculate(any())).thenThrow(new UnavailableTradingPeriodException(
                UnavailableTradingPeriodException.Reason.INSUFFICIENT_WARMUP));
        var request = new BacktestRequest("005930", Strategy.SMA_CROSSOVER,
                LocalDate.of(2021, 12, 20), LocalDate.of(2022, 1, 10), 100_000,
                5, 20);


        mvc.perform(postJson("/api/backtests/stream", request))
                .andExpect(status().is(422))
                .andExpect(jsonPath("$.code").value("INSUFFICIENT_WARMUP"))
                .andExpect(jsonPath("$.action").value("DELAY_START"))
                .andExpect(jsonPath("$.suggestion").isNotEmpty())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andDo(document("warmup", requestFieldsForStrategy(), problemFields()));
    }

    @Test
    void 엔진_장애에는_추적_ID와_재시도_안내를_반환한다() throws Exception {
        var requestId = UUID.fromString("d530225c-7ce3-453b-b114-f76a59566ad7");
        when(calculations.calculate(any())).thenThrow(new BacktestEngineUnavailableException(requestId,
                new IllegalStateException("엔진 연결 실패")));
        var request = new BacktestRequest("005930", Strategy.BUY_AND_HOLD,
                LocalDate.of(2024, 4, 22), LocalDate.of(2024, 4, 23), 100,
                null, null);


        mvc.perform(postJson("/api/backtests", request))
                .andExpect(status().isBadGateway())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.requestId").value(requestId.toString()))
                .andExpect(jsonPath("$.code").value("ENGINE_UNAVAILABLE"))
                .andExpect(jsonPath("$.action").value("RETRY"))
                .andDo(document("engine-unavailable", requestFieldsForStrategy(), problemFields()));
    }

    private MockHttpServletRequestBuilder postJson(String path, BacktestRequest request) {
        return post(path).contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsBytes(request));
    }
}
