import fieldStyles from '../field.module.css'
import styles from './StrategyFields.module.css'
import { Button } from '~/Button'
import { UnitInput } from '~/UnitInput'
import { Select } from '~/Select'
import { useStore } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import { pick } from 'es-toolkit'
import { strategies } from '../../conditions'
import { movingAveragePeriodError, useDraftStore } from '../draft'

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
      <div className={fieldStyles.field}>
        <span>투자 전략</span>
        <Select
          label="투자 전략"
          options={strategies}
          value={draft.strategy}
          onChange={(strategy) => update({ strategy })}
        />
      </div>
      {draft.strategy === 'SMA_CROSSOVER' ? (
        <>
          {periods.map(([key, label]) => {
            const days = draft[key]
            const invalid = error?.[key] ?? false
            const canDecreasePeriod = days !== undefined && days > 1
            return (
              <div className={fieldStyles.field} key={key}>
                <label htmlFor={key}>{label}</label>
                <div className={styles['period-input']}>
                  <UnitInput
                    className={fieldStyles.number}
                    id={key}
                    unit="일"
                    type="number"
                    required
                    min={1}
                    aria-invalid={invalid}
                    aria-describedby={invalid ? 'moving-average-period-error' : undefined}
                    value={days ?? ''}
                    onChange={(e) => update({ [key]: e.target.valueAsNumber || undefined })}
                  />
                  <fieldset aria-label={label + ' 기간 조절'} className={styles.adjustments}>
                    <Button
                      variant="weak"
                      aria-label={label + ' 하루 줄이기'}
                      disabled={!canDecreasePeriod}
                      onClick={() => update({ [key]: (days ?? 1) - 1 })}
                    >
                      −
                    </Button>
                    <Button
                      variant="weak"
                      aria-label={label + ' 하루 늘리기'}
                      onClick={() => update({ [key]: (days ?? 0) + 1 })}
                    >
                      +
                    </Button>
                  </fieldset>
                </div>
              </div>
            )
          })}
          {error && <p id="moving-average-period-error" role="alert">{error.message}</p>}
        </>
      ) : (
        <p>첫 거래일 시가에 매수해 마지막 날까지 보유해요.</p>
      )}
    </>
  )
}
