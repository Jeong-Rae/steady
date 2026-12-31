import { Field } from '@/s3d/Field'
import { MovingAverageField } from '@/backtest/run/StrategyFields/MovingAverageField'
import { Select } from '@/s3d/Select'
import { useStore } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import { pick } from 'es-toolkit'
import { strategies } from '@/backtest/conditions'
import { movingAveragePeriodError, useDraftStore } from '@/backtest/run/draft'

const periods = [
  ['shortPeriod', '단기 이동평균'],
  ['longPeriod', '장기 이동평균'],
] as const

export function StrategyFields() {
  const store = useDraftStore()
  const draft = useStore(
    store,
    useShallow(state => pick(state, ['strategy', 'shortPeriod', 'longPeriod'])),
  )
  const update = store.setState
  const error = movingAveragePeriodError(draft)
  return (
    <>
      <Field label="투자 전략" htmlFor="strategy">
        <Select
          id="strategy"
          label="투자 전략"
          options={strategies}
          value={draft.strategy}
          onChange={(strategy) => update({ strategy })}
        />
      </Field>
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
        <p>첫 거래일 시가에 매수해 마지막 날까지 보유해요.</p>
      )}
    </>
  )
}
