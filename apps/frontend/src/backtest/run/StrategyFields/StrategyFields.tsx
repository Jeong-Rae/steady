import './StrategyFields.css'
import { Button } from '~/Button'
import { UnitInput } from '~/UnitInput'
import { Select } from '~/Select'
import { useStore } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import { pick } from 'es-toolkit'
import { strategies } from '../../conditions'
import { invalidPeriods, useDraftStore } from '../draft'

export function StrategyFields() {
  const store = useDraftStore()
  const draft = useStore(
    store,
    useShallow(state => pick(state, ['strategy', 'shortPeriod', 'longPeriod'])),
  )
  const update = store.setState
  const invalid = invalidPeriods(draft)
  return (
    <>
      <div className="field">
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
          {(['shortPeriod', 'longPeriod'] as const).map((key, i) => {
            const label = i ? '장기 이동평균' : '단기 이동평균'
            const days = draft[key]
            return (
              <div className="field" key={key}>
                <label htmlFor={key}>{label}</label>
                <div className="period-input">
                  <UnitInput
                    id={key}
                    unit="일"
                    type="number"
                    required
                    min={1}
                    aria-invalid={invalid}
                    value={days ?? ''}
                    onChange={(e) => update({ [key]: e.target.valueAsNumber || undefined })}
                  />
                  <Button
                    appearance="soft"
                    aria-label={label + ' 하루 줄이기'}
                    disabled={!days || days <= 1}
                    onClick={() => update({ [key]: (days ?? 1) - 1 })}
                  >
                    −
                  </Button>
                  <Button
                    appearance="soft"
                    aria-label={label + ' 하루 늘리기'}
                    onClick={() => update({ [key]: (days ?? 0) + 1 })}
                  >
                    +
                  </Button>
                </div>
              </div>
            )
          })}
          {invalid ? (
            <p role="alert">단기 기간을 장기 기간보다 짧게 입력해 주세요.</p>
          ) : null}
        </>
      ) : (
        <p>첫 거래일 시가에 매수해 마지막 날까지 보유해요.</p>
      )}
    </>
  )
}
