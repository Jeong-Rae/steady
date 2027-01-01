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
        <p>{recurring ? '시작 투자금은 첫 거래일에 장이 열릴 때 써요. 납입금은 그날 장이 끝날 때 주식을 사는 데 써요.' : '첫 거래일에 장이 열릴 때 사서 마지막 날까지 보유해요.'}</p>
      )}
    </>
  )
}
