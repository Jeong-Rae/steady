package dev.steady.app.backtest.adapter.in.web.controller;

import static org.springframework.restdocs.payload.JsonFieldType.NUMBER;
import static org.springframework.restdocs.payload.JsonFieldType.STRING;
import static org.springframework.restdocs.payload.PayloadDocumentation.fieldWithPath;
import static org.springframework.restdocs.payload.PayloadDocumentation.requestFields;
import static org.springframework.restdocs.payload.PayloadDocumentation.responseFields;

import org.springframework.restdocs.payload.RequestFieldsSnippet;
import org.springframework.restdocs.payload.ResponseFieldsSnippet;

final class BacktestDocumentation {
    static RequestFieldsSnippet requestFieldsForStrategy() {
        return requestFields(
                fieldWithPath("symbol").type(STRING).description("종목 코드"),
                fieldWithPath("strategy").type(STRING).description("BUY_AND_HOLD 또는 SMA_CROSSOVER"),
                fieldWithPath("start").type(STRING).description("시작일(포함)"),
                fieldWithPath("end").type(STRING).description("종료일(포함)"),
                fieldWithPath("currency").type(STRING).optional().description("투자 통화(생략하면 종목 통화)"),
                fieldWithPath("initialCash").type(NUMBER).description("시작 투자금(1~1억, 정기 납입 시 0 허용)"),
                fieldWithPath("recurringContribution.amount").type(NUMBER).optional().description("회당 납입액(1~1억)"),
                fieldWithPath("recurringContribution.frequency").type(STRING).optional().description(
                        "DAILY(매 거래일), WEEKLY(월요일), MONTHLY(매월 1일). 주간·월간 휴장일은 다음 거래일로 이월합니다."),
                fieldWithPath("shortPeriod").type(NUMBER).optional().description("교차 전략의 단기 거래일 수"),
                fieldWithPath("longPeriod").type(NUMBER).optional().description("단기보다 긴 장기 거래일 수"));
    }

    static ResponseFieldsSnippet resultFields() {
        return responseFields(
                fieldWithPath("symbol").type(STRING).description("종목 코드"),
                fieldWithPath("currency").type(STRING).description("투자 통화(KRW 또는 USD)"),
                fieldWithPath("closingRate.date").type(STRING).description("환율 기준일"),
                fieldWithPath("closingRate.wonPerDollar").type(NUMBER).description("1달러당 원화 종가"),
                fieldWithPath("finalEquity").type(STRING).description("최종 평가액(투자 통화)"),
                fieldWithPath("cumulativeReturn").type(NUMBER).description("누적 원금 대비 기간 수익률(납입 전 0)"),
                fieldWithPath("maxDrawdown").type(NUMBER).description("최고점 대비 최대 하락률(비율)"),
                fieldWithPath("series[].candle.date").type(STRING).description("거래일"),
                fieldWithPath("series[].candle.open").type(STRING).description("시가(투자 통화)"),
                fieldWithPath("series[].candle.high").type(STRING).description("고가(투자 통화)"),
                fieldWithPath("series[].candle.low").type(STRING).description("저가(투자 통화)"),
                fieldWithPath("series[].candle.close").type(STRING).description("종가(투자 통화)"),
                fieldWithPath("series[].candle.volume").type(NUMBER).description("거래량(주)"),
                fieldWithPath("series[].candle.sharesPerOldShare").type(NUMBER).description("당시 1주당 환산 주식 수"),
                fieldWithPath("series[].cash").type(STRING).description("마감 후 주문 가능한 현금"),
                fieldWithPath("series[].totalContributed").type(STRING).description("누적 원금"),
                fieldWithPath("series[].maxDrawdown").type(NUMBER).description("해당 거래일까지 납입 효과를 제외한 최고점 대비 최대 하락률"),
                fieldWithPath("series[].equity").type(STRING).description("종가 기준 평가액(투자 통화)"),
                fieldWithPath("fills[].date").type(STRING).description("체결일"),
                fieldWithPath("fills[].side").type(STRING).description("BUY 또는 SELL"),
                fieldWithPath("fills[].price").type(STRING).description("체결가(투자 통화)"),
                fieldWithPath("fills[].quantity").type(NUMBER).description("체결 수량(주)"));
    }

    static ResponseFieldsSnippet problemFields() {
        return responseFields(
                fieldWithPath("title").type(STRING).description("오류 제목"),
                fieldWithPath("instance").type(STRING).description("요청 경로"),
                fieldWithPath("status").type(NUMBER).description("HTTP 상태"),
                fieldWithPath("detail").type(STRING).description("오류 설명"),
                fieldWithPath("requestId").type(STRING).optional().description("엔진 장애 추적 ID"),
                fieldWithPath("action").type(STRING).description("권장 행동"),
                fieldWithPath("suggestion").type(STRING).description("복구 안내"),
                fieldWithPath("code").type(STRING).description("오류 원인 코드"));
    }
}
