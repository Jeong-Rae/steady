import { Button } from '@/s3d/Button'
import { Field } from '@/s3d/Field'
import { Numeral } from '@/s3d/Numeral'
import type { InvestmentConditions } from '@/backtest/conditions'
import type { TradingDates } from '@/backtest/instruments'
import { inDateRange, useDraftStore } from '@/backtest/run/draft'
import fieldStyles from '@/backtest/run/field.module.css'
import styles from '@/backtest/run/PeriodField/PeriodField.module.css'

function periodStart(end: string, months: number, includeEnd = true) {
  const d = new Date(end)
  if (includeEnd) d.setUTCDate(d.getUTCDate() + 1)
  const day = d.getUTCDate()
  d.setUTCMonth(d.getUTCMonth() - months, 1)
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()
  d.setUTCDate(Math.min(day, last))
  return d.toISOString().slice(0, 10)
}

const presets = [1, 3, 5, '최대'] as const
type Preset = typeof presets[number]

type Dates = Pick<InvestmentConditions, 'start' | 'end'>
type PeriodButtonProps = {
  dates: Dates
  period: Preset
  range: TradingDates
  onChange: (dates: Dates) => void
}

function presetDates(end: string, period: Preset, range: TradingDates): Dates | undefined {
  if (period === '최대') {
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
      {period === '최대' ? period : <span><Numeral>{period}</Numeral>년</span>}
    </Button>
  )
}

export function PeriodPresets({ dates, range }: { dates: Dates; range: TradingDates }) {
  const update = useDraftStore().setState

  return (
    <Field className={fieldStyles.section} label="투자 기간" labelId="investment-period">
      <fieldset className={styles.presets} aria-labelledby="investment-period">
        {presets.map(period => (
          <PeriodButton key={period} period={period} dates={dates} range={range} onChange={update} />
        ))}
      </fieldset>
    </Field>
  )
}
