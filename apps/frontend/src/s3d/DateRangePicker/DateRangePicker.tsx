import { useState } from 'react'
import { Calendar, CalendarButton, type CalendarOverlay } from '../DatePicker/Calendar'
import { isCalendarDate } from '../DatePicker'
import calendarStyles from '../DatePicker/DatePicker.module.css'
import styles from './DateRangePicker.module.css'

type Dates = { start: string; end: string }
type RangeProps = {
  label: string
  value: Dates
  min: string
  max: string
  onChange: (dates: Dates) => void
}

type Props = RangeProps & {
  ids: Dates
  invalid?: { start: boolean; end: boolean }
  errorId?: string
}

const endpoints = ['start', 'end'] as const
const labels = { start: '시작일', end: '종료일' }

function display(date: string) {
  return date.replaceAll('-', '.')
}

function parse(input: string) {
  return input.replaceAll('.', '-').replace(/^(\d{4})(\d{2})(\d{2})$/, '$1-$2-$3')
}

export function DateRangePicker({ ids, invalid, errorId, ...props }: Props) {
  const { value, label, onChange } = props

  function input(key: keyof Dates) {
    return (
      <input
        id={ids[key]}
        aria-label={labels[key]}
        aria-invalid={invalid?.[key] ?? false}
        aria-describedby={invalid?.[key] ? errorId : undefined}
        inputMode="numeric"
        placeholder="YYYY.MM.DD"
        required
        value={display(value[key])}
        onChange={event => onChange({ ...value, [key]: parse(event.target.value) })}
      />
    )
  }

  return (
    <div className={calendarStyles.field + ' ' + styles.field}>
      {input('start')}
      <span aria-hidden="true">→</span>
      {input('end')}
      <CalendarButton label={label}>
        {overlay => <RangeCalendar {...props} {...overlay} />}
      </CalendarButton>
    </div>
  )
}

function RangeCalendar({ value, label, min, max, onChange, trigger, controller }: RangeProps & CalendarOverlay) {
  function available(date: string) {
    return isCalendarDate(date) && date >= min && date <= max
  }

  const [dates, setDates] = useState(() => {
    const start = available(value.start) ? value.start : ''
    const end = available(value.end) && value.end >= start ? value.end : ''
    return { start, end }
  })
  const [editing, setEditing] = useState<keyof Dates | null>(null)

  const choosingEnd = editing === 'end' || (!editing && !!dates.start && !dates.end)
  const choosingStart = editing === 'start' || (!editing && !dates.start && !!dates.end)

  function select(date: string) {
    if (choosingEnd) {
      setDates({ start: dates.start, end: date })
    } else {
      setDates({ start: date, end: choosingStart ? dates.end : '' })
    }
    setEditing(null)
  }

  return (
    <Calendar
      trigger={trigger}
      controller={controller}
      label={label}
      min={choosingEnd && dates.start ? dates.start : min}
      max={choosingStart && dates.end ? dates.end : max}
      start={dates.start}
      end={dates.end}
      onSelect={select}
      onConfirm={() => onChange(dates)}
      header={jump => (
        <div className={styles.summary} aria-live="polite">
          {endpoints.map(key => (
            <button
              key={key}
              type="button"
              aria-pressed={key === 'end' ? choosingEnd : choosingStart}
              onClick={() => {
                setEditing(key)
                jump(dates[key] || dates.start || dates.end || max)
              }}
            >
              <span>{labels[key]}</span>
              {display(dates[key]) || '날짜 선택'}
            </button>
          ))}
        </div>
      )}
    />
  )
}
