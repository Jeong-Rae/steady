import { DatePicker } from '~/DatePicker'
import { Field } from '~/Field'
import type { TradingDates } from '../../instruments'
import type { Conditions } from '../../conditions'
import { inDateRange, useDraftStore } from '../draft'

type PeriodDateFieldProps = {
  name: 'start' | 'end'
  dates: Pick<Conditions, 'start' | 'end'>
  range: TradingDates
  invalid: boolean
}

export function PeriodDateField({ name, dates, range, invalid }: PeriodDateFieldProps) {
  const store = useDraftStore()
  const label = name === 'start' ? '시작일' : '종료일'
  const min = name === 'end' && inDateRange(dates.start, range) ? dates.start : range.firstDate
  const max = name === 'start' && inDateRange(dates.end, range) ? dates.end : range.lastDate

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
