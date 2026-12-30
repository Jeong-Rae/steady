import { useState, type AriaAttributes } from 'react'
import { Calendar, CalendarButton, type CalendarOverlay } from './Calendar'
import { isCalendarDate } from './date'
import styles from './DatePicker.module.css'

type DatePickerProps = {
  id: string
  label: string
  value: string
  min: string
  max: string
  onChange: (value: string) => void
} & Pick<AriaAttributes, 'aria-invalid' | 'aria-describedby'>

export function DatePicker(props: DatePickerProps) {
  const { id, value, label, onChange } = props
  return (
    <div className={styles.field}>
      <input
        id={id}
        aria-label={label}
        aria-invalid={props['aria-invalid']}
        aria-describedby={props['aria-describedby']}
        inputMode="numeric"
        placeholder="YYYY-MM-DD"
        required
        value={value}
        onChange={event => onChange(event.target.value.replace(/^(\d{4})(\d{2})(\d{2})$/, '$1-$2-$3'))}
      />
      <CalendarButton label={label}>
        {overlay => <SingleDateCalendar {...props} {...overlay} />}
      </CalendarButton>
    </div>
  )
}

function SingleDateCalendar({ label, value, min, max, onChange, trigger, controller }: DatePickerProps & CalendarOverlay) {
  const [selected, setSelected] = useState(isCalendarDate(value) && value >= min && value <= max ? value : '')
  return (
    <Calendar
      label={label}
      min={min}
      max={max}
      trigger={trigger}
      controller={controller}
      initialDate={isCalendarDate(value) ? value : undefined}
      start={selected}
      onSelect={setSelected}
      onConfirm={() => onChange(selected)}
    />
  )
}
