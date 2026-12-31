import { DatePicker } from '@/s3d/DatePicker'
import { Field } from '@/s3d/Field'
import type { TradingDates } from '@/backtest/instruments'
import type { InvestmentConditions } from '@/backtest/conditions'
import { type dateRangeError, inDateRange, useDraftStore } from '@/backtest/run/draft'

type PeriodProps = {
  dates: Pick<InvestmentConditions, 'start' | 'end'>
  range: TradingDates
  error: ReturnType<typeof dateRangeError>
}

export function StartPeriodDateField({ dates, range, error }: PeriodProps) {
  const max = inDateRange(dates.end, range) ? dates.end : range.lastDate

  return <PeriodDateField name="start" min={range.firstDate} max={max} dates={dates} error={error} />
}

export function EndPeriodDateField({ dates, range, error }: PeriodProps) {
  const min = inDateRange(dates.start, range) ? dates.start : range.firstDate

  return <PeriodDateField name="end" min={min} max={range.lastDate} dates={dates} error={error} />
}

type PeriodDateFieldProps = Pick<PeriodProps, 'dates' | 'error'> & {
  name: 'start' | 'end'
  min: string
  max: string
}

function PeriodDateField({ name, min, max, dates, error }: PeriodDateFieldProps) {
  const store = useDraftStore()
  const label = name === 'start' ? '시작일' : '종료일'
  const invalid = error?.[name] ?? false

  return (
    <Field label={label} htmlFor={name}>
      <DatePicker
        id={name}
        label={label}
        aria-invalid={invalid}
        aria-describedby={invalid ? 'period-error' : undefined}
        min={min}
        max={max}
        value={dates[name]}
        onChange={date => store.setState({ [name]: date })}
      />
    </Field>
  )
}
