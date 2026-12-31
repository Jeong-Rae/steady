import { useMonthNavigation } from '@/s3d/DatePicker/monthNavigation'
import { range } from 'es-toolkit'
import type { RefObject } from 'react'
import { dateAt } from '@/s3d/DatePicker/date'
import styles from '@/s3d/DatePicker/DatePicker.module.css'

const weekdays = '일월화수목금토'
const arrows: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }

type CalendarDaysProps = {
  cursor: string
  selected: string
  active: RefObject<HTMLButtonElement | null>
  onSelect: (date: string) => void
  onMove: (date: string) => void
}

export function CalendarDays(props: CalendarDaysProps) {
  const { year, month, lastDay } = useMonthNavigation()
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay()

  return (
    <div className={styles.days}>
      {Array.from(weekdays, name => <span key={name} aria-hidden="true">{name}</span>)}
      {range(1, lastDay + 1).map(day => {
        const date = dateAt(year, month, day)
        const weekday = (firstWeekday + day - 1) % 7
        return <DayButton key={date} date={date} day={day} weekday={weekday} {...props} />
      })}
    </div>
  )
}

type DayButtonProps = CalendarDaysProps & { date: string; day: number; weekday: number }

function DayButton({ date, day, weekday, cursor, active, selected, onMove, onSelect }: DayButtonProps) {
  const { year, month, min, max } = useMonthNavigation()
  const focused = cursor === date

  return (
    <button
      type="button"
      data-weekday={weekday}
      ref={focused ? active : undefined}
      tabIndex={focused ? 0 : -1}
      style={day === 1 ? { gridColumnStart: weekday + 1 } : undefined}
      disabled={date < min || date > max}
      aria-label={`${year}년 ${month}월 ${day}일 ${weekdays[weekday]}요일`}
      aria-pressed={date === selected}
      onClick={() => onSelect(date)}
      onKeyDown={event => {
        const offset = arrows[event.key]
        if (!offset) return
        event.preventDefault()
        onMove(dateAt(year, month, day + offset))
      }}
    >
      <span>{day}</span>
    </button>
  )
}
