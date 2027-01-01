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

import com.fasterxml.jackson.annotation.JsonInclude;
import dev.steady.engine.adapter.in.web.dto.BacktestRequest;
import dev.steady.engine.adapter.in.web.handler.BacktestExceptionHandler;
import dev.steady.engine.application.port.in.CalculateInvestmentResultUsecase;
import dev.steady.engine.domain.marketdata.UnavailableTradingPeriodException;
import dev.steady.engine.domain.backtest.RecurringContribution;
import dev.steady.engine.domain.strategy.Strategy;
import java.time.LocalDate;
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
import tools.jackson.databind.json.JsonMapper;

@ExtendWith(RestDocumentationExtension.class)
@DisplayName("/simulations 요청과 응답")
class BacktestControllerTest {
    private final CalculateInvestmentResultUsecase calculations = mock(CalculateInvestmentResultUsecase.class);
    private final JsonMapper json = JsonMapper.builder()
            .changeDefaultPropertyInclusion(inclusion -> inclusion.withValueInclusion(JsonInclude.Include.NON_NULL))
            .build();
    private MockMvc mvc;

    @BeforeEach
    void setUp(RestDocumentationContextProvider documentation) {
        mvc = MockMvcBuilders.standaloneSetup(new BacktestController(calculations))
                .setControllerAdvice(new BacktestExceptionHandler())
                .apply(documentationConfiguration(documentation))
                .build();
    }

    @Test
    void 월간_투자_조건을_입력_포트에_전달한다() throws Exception {
        when(calculations.calculate(any())).thenReturn(BacktestFixtures.twoTradingDays());
        var request = new BacktestRequest("005930", Strategy.BUY_AND_HOLD,
                LocalDate.of(2024, 4, 1), LocalDate.of(2024, 4, 30), 100,
                null, null, new BacktestRequest.Contribution(100, RecurringContribution.Frequency.MONTHLY));


        mvc.perform(postJson("/simulations", request))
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


        mvc.perform(postJson("/simulations", request))
                .andExpect(status().isOk());


        verify(calculations).calculate(argThat(input -> input.recurringContribution().amount() == 10
                && input.strategy().strategy() == Strategy.SMA_CROSSOVER));
    }

    @Test
    void 납입액이_0이면_거부한다() throws Exception {
        var request = new BacktestRequest("005930", Strategy.BUY_AND_HOLD,
                LocalDate.of(2024, 4, 1), LocalDate.of(2024, 4, 30), 100,
                null, null, new BacktestRequest.Contribution(0, RecurringContribution.Frequency.DAILY));


        mvc.perform(postJson("/simulations", request))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_CONTRIBUTION"));
    }

    @Test
    void 초기_투자금_상한인_1억_원을_입력_포트에_전달한다() throws Exception {
        when(calculations.calculate(any())).thenReturn(BacktestFixtures.twoTradingDays());
        var request = new BacktestRequest("005930", Strategy.BUY_AND_HOLD,
                LocalDate.of(2024, 4, 22), LocalDate.of(2024, 4, 23), 100_000_000,
                null, null);


        mvc.perform(postJson("/simulations", request))
                .andExpect(status().isOk());


        verify(calculations).calculate(argThat(input -> input.initialCash() == 100_000_000));
    }

    @Test
    void 매수_후_보유_요청에_일별_평가와_체결을_반환한다() throws Exception {
        when(calculations.calculate(any())).thenReturn(BacktestFixtures.twoTradingDays());
        var request = new BacktestRequest("005930", Strategy.BUY_AND_HOLD,
                LocalDate.of(2024, 4, 22), LocalDate.of(2024, 4, 23), 100,
                null, null);


        mvc.perform(postJson("/simulations", request))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.currency").value("KRW"))
                .andExpect(jsonPath("$.fills[0].price").value("100"))
                .andExpect(jsonPath("$.finalEquity").value("110"))
                .andExpect(jsonPath("$.series[1].equity").value("110"))
                .andExpect(jsonPath("$.fills[0].quantity").value(1))
                .andDo(document("buy-and-hold", requestFieldsForStrategy(), resultFields()));
    }

    @Test
    void 달러_체결가와_평가액을_센트_미만까지_문자열로_보낸다() throws Exception {
        when(calculations.calculate(any())).thenReturn(BacktestFixtures.fractionalPrice());
        var date = LocalDate.of(2024, 4, 22);
        var request = new BacktestRequest("AAPL", Strategy.BUY_AND_HOLD, date, date, 30, null, null);


        mvc.perform(postJson("/simulations", request))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currency").value("USD"))
                .andExpect(jsonPath("$.series[0].candle.open").value("29.50415"))
                .andExpect(jsonPath("$.fills[0].price").value("29.50415"))
                .andExpect(jsonPath("$.finalEquity").value("30.00001"))
                .andDo(document("fractional-price", requestFieldsForStrategy(), resultFields()));
    }

    @Test
    void 초기_투자금이_1억_원을_넘으면_거부한다() throws Exception {
        var request = new BacktestRequest("005930", Strategy.BUY_AND_HOLD,
                LocalDate.of(2024, 4, 22), LocalDate.of(2024, 4, 23), 100_000_001,
                null, null);


        mvc.perform(postJson("/simulations", request))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.code").value("INVALID_CASH"))
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andDo(document("invalid-cash", requestFieldsForStrategy(), problemFields()));
    }

    @Test
    void 단기와_장기_기간이_같으면_거부한다() throws Exception {
        var request = new BacktestRequest("005930", Strategy.SMA_CROSSOVER,
                LocalDate.of(2024, 4, 22), LocalDate.of(2024, 4, 23), 500,
                5, 5);


        mvc.perform(postJson("/simulations", request))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.code").value("INVALID_PERIODS"))
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andDo(document("invalid-periods", requestFieldsForStrategy(), problemFields()));
    }

    @Test
    void 내부_오류의_파일_경로는_응답에서_제외한다() throws Exception {
        when(calculations.calculate(any())).thenThrow(new IllegalStateException("/private/prices.csv"));
        var request = new BacktestRequest("005930", Strategy.BUY_AND_HOLD,
                LocalDate.of(2024, 4, 22), LocalDate.of(2024, 4, 23), 100_000,
                null, null);


        mvc.perform(postJson("/simulations", request)
                        .header("X-Request-Id", "d530225c-7ce3-453b-b114-f76a59566ad7"))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.requestId").value("d530225c-7ce3-453b-b114-f76a59566ad7"))
                .andExpect(jsonPath("$.code").value("SIMULATION_FAILED"))
                .andExpect(jsonPath("$.detail").value("투자 결과를 계산하지 못했어요."))
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andDo(document("simulation-failure", requestFieldsForStrategy(), problemFields()));
    }

    @Test
    void 선행_일봉이_부족하면_기간_오류를_반환한다() throws Exception {
        when(calculations.calculate(any())).thenThrow(new UnavailableTradingPeriodException(
                UnavailableTradingPeriodException.Reason.INSUFFICIENT_WARMUP));
        var request = new BacktestRequest("005930", Strategy.SMA_CROSSOVER,
                LocalDate.of(2024, 4, 22), LocalDate.of(2024, 4, 23), 100,
                5, 20);


        mvc.perform(postJson("/simulations", request))
                .andExpect(status().is(422))
                .andExpect(jsonPath("$.status").value(422))
                .andExpect(jsonPath("$.code").value("INSUFFICIENT_WARMUP"))
                .andDo(document("warmup", requestFieldsForStrategy(), problemFields()));
    }

    private MockHttpServletRequestBuilder postJson(String path, BacktestRequest request) {
        return post(path).contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsBytes(request));
    }
}
