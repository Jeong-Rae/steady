import { StrategySelect } from '@/backtest/run/StrategyFields/StrategySelect'
import { MovingAverageField } from '@/backtest/run/StrategyFields/MovingAverageField'
import { useStore } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import { pick } from 'es-toolkit'
import { movingAveragePeriodError, useDraftStore } from '@/backtest/run/draft'

const periods = [
  ['shortPeriod', '단기 이동평균'],
  ['longPeriod', '장기 이동평균'],
] as const

export function StrategyFields() {
  const store = useDraftStore()
  const recurring = useStore(store, state => !!state.recurringContribution)
  const draft = useStore(
    store,
    useShallow(state => pick(state, ['strategy', 'shortPeriod', 'longPeriod'])),
  )
  const error = movingAveragePeriodError(draft)
  return (
    <>
      <StrategySelect />
      {draft.strategy === 'SMA_CROSSOVER' ? (
        <>
          {periods.map(([key, label]) => (
            <MovingAverageField
              key={key}
              period={key}
              label={label}
              days={draft[key]}
              invalid={error?.[key] ?? false}
            />
          ))}
          {error && <p id="moving-average-period-error" role="alert">{error.message}</p>}
        </>
      ) : (
        <p>{recurring ? '초기 투자금은 첫날 시가에, 납입금은 납입일 종가에 매수해요.' : '첫 거래일 시가에 매수해 마지막 날까지 보유해요.'}</p>
      )}
    </>
  )
}
