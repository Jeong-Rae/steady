import { useRef } from 'react'
import fieldStyles from '../field.module.css'
import styles from './PeriodField.module.css'
import { Numeral } from '~/Numeral'
import { DatePicker } from '~/DatePicker'
import { pick } from 'es-toolkit'
import { useStore } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import { dateRangeError, inDateRange, useDraftStore } from '../draft'
import type { TradingDates } from '../../instruments'
import { Button } from '~/Button'
import type { Conditions } from '../../conditions'

function periodStart(end: string, months: number, includeEnd = true) {
  const d = new Date(end)
  if (includeEnd) d.setUTCDate(d.getUTCDate() + 1)
  const day = d.getUTCDate()
  d.setUTCMonth(d.getUTCMonth() - months, 1)
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()
  d.setUTCDate(Math.min(day, last))
  return d.toISOString().slice(0, 10)
}

const presets = [1, 3, 5, 'Max'] as const
type Preset = typeof presets[number]

type Dates = Pick<Conditions, 'start' | 'end'>
type PeriodButtonProps = {
  dates: Dates
  period: Preset
  range: TradingDates | undefined
  onChange: (dates: Dates) => void
}

function presetDates(end: string, period: Preset, range: TradingDates | undefined): Dates | undefined {
  if (!range) return
  if (period === 'Max') {
    const start = periodStart(range.lastDate, 120, false)
    return { start: start < range.firstDate ? range.firstDate : start, end: range.lastDate }
  }
  if (!inDateRange(end, range)) return
  const start = periodStart(end, period * 12)
  if (inDateRange(start, range)) return { start, end }
}

function PeriodButton({ dates, onChange, period, range }: PeriodButtonProps) {
  const preset = presetDates(dates.end, period, range)
  return (
    <Button
      variant="weak"
      disabled={!preset}
      pressed={preset?.start === dates.start && preset.end === dates.end}
      onClick={() => { if (preset) onChange(preset) }}
    >
      {period === 'Max' ? period : <span><Numeral>{period}</Numeral>년</span>}
    </Button>
  )
}

export function PeriodField({ range }: { range: TradingDates | undefined }) {
  const dateRow = useRef<HTMLDivElement>(null)
  const store = useDraftStore()
  const dates = useStore(store, useShallow(state => pick(state, ['start', 'end'])))
  const update = store.setState
  if (!range) return null

  const error = dateRangeError(dates, range)
  return (
    <>
      <div className={styles.period}>
        <span id="investment-period">투자 기간</span>
        <fieldset className={styles.presets} aria-labelledby="investment-period">
          {presets.map(period => (
            <PeriodButton key={period} period={period} dates={dates} range={range} onChange={update} />
          ))}
        </fieldset>
      </div>
      <div className={styles.dates}>
        <label htmlFor="start">시작일</label>
        <label htmlFor="end">종료일</label>
        <div ref={dateRow} className={styles.inputs}>
          {(['start', 'end'] as const).map(key => {
            const invalid = error?.[key] ?? false
            return (
              <DatePicker
                key={key}
                id={key}
                popoverAnchor={dateRow}
                label={key === 'start' ? '시작일' : '종료일'}
                aria-invalid={invalid}
                aria-describedby={invalid ? 'period-error' : undefined}
                min={key === 'end' && inDateRange(dates.start, range) ? dates.start : range.firstDate}
                max={key === 'start' && inDateRange(dates.end, range) ? dates.end : range.lastDate}
                value={dates[key]}
                onChange={date => update({ [key]: date })}
              />
            )
          })}
        </div>
      </div>
      {error && <p className={fieldStyles.hint} id="period-error" role="alert">{error.message}</p>}
    </>
  )
}
