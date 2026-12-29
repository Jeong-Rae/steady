import fieldStyles from '../field.module.css'
import styles from './PeriodField.module.css'
import { Numeral } from '~/Numeral'
import controls from '~/control.module.css'
import { pick } from 'es-toolkit'
import { useStore } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import { dateRangeError, firstDate, inDateRange, lastDate, useDraftStore } from '../draft'
import { Button } from '~/Button'
import type { Conditions } from '../../conditions'

function periodStart(end: string, months: number) {
  const d = new Date(end)
  d.setUTCDate(d.getUTCDate() + 1)
  const day = d.getUTCDate()
  d.setUTCMonth(d.getUTCMonth() - months, 1)
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()
  d.setUTCDate(Math.min(day, last))
  return d.toISOString().slice(0, 10)
}

type Dates = Pick<Conditions, 'start' | 'end'>
type PeriodButtonProps = { dates: Dates; months: number; onStartChange: (start: string) => void }

function PeriodButton({ dates, onStartChange, months }: PeriodButtonProps) {
  const start = inDateRange(dates.end) ? periodStart(dates.end, months) : ''
  const canApply = inDateRange(start)
  const [duration, unit] = months < 12 ? [months, '개월'] : [months / 12, '년']
  return (
    <Button
      variant="weak"
      disabled={!canApply}
      pressed={canApply && start === dates.start}
      onClick={() => onStartChange(start)}
    >
      <span>
        <Numeral>{duration}</Numeral>{unit}
      </span>
    </Button>
  )
}

export function PeriodField() {
  const store = useDraftStore()
  const dates = useStore(store, useShallow(state => pick(state, ['start', 'end'])))
  const update = store.setState
  const error = dateRangeError(dates)
  return (
    <>
      <div className={styles.period}>
        <span>투자 기간</span>
        <div className={styles.presets}>
          {[3, 6, 12, 36].map((months) => (
            <PeriodButton key={months} months={months} dates={dates} onStartChange={start => update({ start })} />
          ))}
        </div>
      </div>
      {(['start', 'end'] as const).map(key => {
        const invalid = error?.[key] ?? false
        return (
          <label key={key} className={styles.date}>
            {key === 'start' ? '시작일' : '종료일'}
            <input
              id={key}
              className={controls.field}
              type="date"
              aria-invalid={invalid}
              aria-describedby={invalid ? 'period-error' : undefined}
              required
              min={key === 'end' && inDateRange(dates.start) ? dates.start : firstDate}
              max={key === 'start' && inDateRange(dates.end) ? dates.end : lastDate}
              value={dates[key]}
              onChange={e => update({ [key]: e.target.value })}
            />
          </label>
        )
      })}
      {error && <p className={fieldStyles.hint} id="period-error" role="alert">{error.message}</p>}
    </>
  )
}
