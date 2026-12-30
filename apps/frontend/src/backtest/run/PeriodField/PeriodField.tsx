import fieldStyles from '../field.module.css'
import styles from './PeriodField.module.css'
import { Numeral } from '~/Numeral'
import controls from '~/control.module.css'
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
  const store = useDraftStore()
  const dates = useStore(store, useShallow(state => pick(state, ['start', 'end'])))
  const strategy = useStore(store, state => state.strategy)
  const update = store.setState
  const error = range && dateRangeError(dates, range)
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
              min={key === 'end' && range && inDateRange(dates.start, range) ? dates.start : range?.firstDate}
              max={key === 'start' && range && inDateRange(dates.end, range) ? dates.end : range?.lastDate}
              value={dates[key]}
              onChange={e => update({ [key]: e.target.value })}
            />
          </label>
        )
      })}
      {!error && strategy === 'SMA_CROSSOVER' && dates.start === range?.firstDate && (
        <p className={fieldStyles.hint}>첫 거래일부터 계산하려면 매수 후 보유를 선택해 주세요.</p>
      )}
      {error && <p className={fieldStyles.hint} id="period-error" role="alert">{error.message}</p>}
    </>
  )
}
