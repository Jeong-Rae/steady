package dev.steady.service.application.port.in;

import dev.steady.contract.Backtest;
import dev.steady.contract.BacktestResult;
import dev.steady.contract.MovingAveragePeriods;

public interface RunBacktestUsecase {
    /**
     * 첫 거래일 시가에 매수하고 요청 기간 동안 보유한 결과를 계산합니다.
     *
     * <ul>
     *   <li>{@code throw UnavailableTradingPeriodException:} 수집 범위를 벗어난 기간</li>
     *   <li>{@code throw UnavailableTradingPeriodException:} 요청 기간에 거래일 없음</li>
     *   <li>{@code throw BacktestEngineUnavailableException:} 엔진에서 실행 결과를 받을 수 없음</li>
     * </ul>
     */
    BacktestResult buyAndHold(Backtest backtest);

    /**
     * 단기·장기 이동평균선 교차 다음 거래일 시가에 거래한 결과를 계산합니다.
     *
     * <ul>
     *   <li>{@code throw UnavailableTradingPeriodException:} 수집 범위를 벗어난 기간</li>
     *   <li>{@code throw UnavailableTradingPeriodException:} 요청 기간에 거래일 없음</li>
     *   <li>{@code throw UnavailableTradingPeriodException:} 장기 이동평균 계산에 필요한 선행 거래일 부족</li>
     *   <li>{@code throw BacktestEngineUnavailableException:} 엔진에서 실행 결과를 받을 수 없음</li>
     * </ul>
     */
    BacktestResult smaCrossover(Backtest backtest, MovingAveragePeriods periods);
}
