import { UnitInput } from '~/UnitInput'
import { Select } from '~/Select'
import { useStore } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import { pick } from 'es-toolkit'
import { strategies } from '../../model'
import { invalidPeriods, useDraftStore } from '../draft'

export function StrategyFields() {
  const store = useDraftStore()
  const draft = useStore(
    store,
    useShallow(state => pick(state, ['strategy', 'shortPeriod', 'longPeriod'])),
  )
  const update = store.setState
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
          <div className="pair">
            {(['shortPeriod', 'longPeriod'] as const).map((key, i) => (
              <label key={key} className="field">
                {i ? '장기 이동평균' : '단기 이동평균'}
                <UnitInput
                  unit="일"
                  type="number"
                  required
                  min={1}
                  value={draft[key] ?? ''}
                  onChange={(e) => update({ [key]: e.target.valueAsNumber || undefined })}
                />
              </label>
            ))}
          </div>
          {invalidPeriods(draft) ? (
            <p role="alert">단기 기간을 장기 기간보다 짧게 입력해 주세요.</p>
          ) : null}
        </>
      ) : (
        <p>첫 거래일 시가에 매수해 마지막 날까지 보유해요.</p>
      )}
    </>
  )
}
