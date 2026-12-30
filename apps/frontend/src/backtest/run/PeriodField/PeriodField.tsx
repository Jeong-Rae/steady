import fieldStyles from '../field.module.css'
import styles from './PeriodField.module.css'
import { Numeral } from '~/Numeral'
import { DatePicker } from '~/DatePicker'
import { pick } from 'es-toolkit'
import { useStore } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import { dateRangeError, firstDate, inDateRange, lastDate, useDraftStore } from '../draft'
import { Button } from '~/Button'
import type { Conditions } from '../../conditions'

function periodDate(date: string) {
  if (!inDateRange(date)) return '미선택'
  const [year, month, day] = date.split('-').map(Number)
  return `${year}년 ${month}월 ${day}일`
}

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
        const label = key === 'start' ? '시작일' : '종료일'
        const invalid = error?.[key] ?? false
        return (
          <div key={key} className={fieldStyles.field}>
            <label htmlFor={key}>{label}</label>
            <DatePicker
              id={key}
              label={label}
              aria-invalid={invalid}
              aria-describedby={invalid ? 'period-error' : undefined}
              min={key === 'end' && inDateRange(dates.start) ? dates.start : firstDate}
              max={key === 'start' && inDateRange(dates.end) ? dates.end : lastDate}
              value={dates[key]}
              describeSelection={date => {
                const start = key === 'start' ? date : dates.start
                const end = key === 'end' ? date : dates.end
                return <><strong>선택된 기간</strong> {periodDate(start)} – {periodDate(end)}</>
              }}
              onChange={date => update({ [key]: date })}
            />
          </div>
        )
      })}
      {error && <p className={fieldStyles.hint} id="period-error" role="alert">{error.message}</p>}
    </>
  )
}
