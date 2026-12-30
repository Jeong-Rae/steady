import * as Dialog from '@radix-ui/react-dialog'
import { range } from 'es-toolkit'
import { autoUpdate, flip, offset, shift, useFloating } from '@floating-ui/react-dom'
import { overlay, useOverlayData } from 'overlay-kit'
import { useId, useRef, useState, type AriaAttributes, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { Button } from '../Button'
import { portalContainer } from '../portalContainer'
import { useBooleanState, useVisualViewport } from 'react-simplikit'
import { DateWheel } from './DateWheel'
import { dateAt, isCalendarDate } from './date'
import styles from './DatePicker.module.css'

type DatePickerProps = {
  id: string
  label: string
  value: string
  min: string
  max: string
  describeSelection?: (date: string) => ReactNode
  onChange: (value: string) => void
} & Pick<AriaAttributes, 'aria-invalid' | 'aria-describedby'>

export function DatePicker(props: DatePickerProps) {
  const { id, value, label, onChange } = props
  const overlayId = useId()
  const expanded = !!useOverlayData()[overlayId]?.isOpen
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
      <button
        type="button"
        aria-label={label + ' 달력 열기'}
        aria-haspopup="dialog"
        aria-expanded={expanded}
        onClick={({ currentTarget }) => {
          if (expanded) return overlay.unmount(overlayId)
          overlay.open(({ isOpen, unmount }) => (
            <Calendar {...props} trigger={currentTarget} open={isOpen} onClose={unmount} />
          ), { overlayId })
        }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" rx="3" />
          <path d="M8 3v4m8-4v4M3 10h18M8 15h2" />
        </svg>
      </button>
    </div>
  )
}

const weekdays = '일월화수목금토'
const arrows: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }

function daysInMonth(year: number, month: number) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}

type CalendarProps = DatePickerProps & {
  trigger: HTMLButtonElement
  open: boolean
  onClose: () => void
}

function Calendar({ value, min, max, label, describeSelection, onChange, trigger, open, onClose }: CalendarProps) {
  const { viewport } = useVisualViewport()
  const mobile = (viewport?.width ?? window.innerWidth) <= 640
  const restoreFocus = useRef(true)
  const { refs, floatingStyles } = useFloating({
    elements: { reference: trigger },
    strategy: 'fixed',
    placement: 'bottom-end',
    middleware: [
      offset(8),
      flip({ fallbackPlacements: ['top-end', 'right', 'left'], padding: 8 }),
      shift({ padding: 8, crossAxis: true }),
    ],
    whileElementsMounted: autoUpdate,
  })

  function withinBounds(date: string) {
    if (date < min) return min
    if (date > max) return max
    return date
  }

  const [selected, setSelected] = useState(() =>
    isCalendarDate(value) && withinBounds(value) === value ? value : '',
  )
  const [cursor, setCursor] = useState(() => withinBounds(isCalendarDate(value) ? value : max))
  const [showWheels, { toggle, setFalse: hideWheels }] = useBooleanState()
  const active = useRef<HTMLButtonElement>(null)
  const [year, month, day] = cursor.split('-').map(Number)
  const [firstYear, firstMonth] = min.split('-').map(Number)
  const [lastYear, lastMonth] = max.split('-').map(Number)
  const years = range(firstYear, lastYear + 1)
  const months = range(year === firstYear ? firstMonth : 1, year === lastYear ? lastMonth + 1 : 13)
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay()
  const lastDay = daysInMonth(year, month)

  function returnToDays() {
    flushSync(hideWheels)
    active.current?.focus()
  }

  function showMonth(y: number, m: number) {
    const end = daysInMonth(y, m)
    setCursor(withinBounds(dateAt(y, m, Math.min(day, end))))
  }

  return (
    <Dialog.Root open={open} modal={mobile} onOpenChange={onClose}>
      <Dialog.Portal container={portalContainer(trigger)}>
        {mobile && <Dialog.Overlay className={styles.overlay} />}
        <Dialog.Content
          ref={mobile ? undefined : refs.setFloating}
          style={mobile ? undefined : floatingStyles}
          className={mobile ? styles.sheet : styles.popover}
          onInteractOutside={event => {
            if (trigger.contains(event.target as Node)) event.preventDefault()
            else if (!mobile) restoreFocus.current = false
          }}
          onOpenAutoFocus={event => {
            event.preventDefault()
            active.current?.focus()
          }}
          onCloseAutoFocus={event => {
            event.preventDefault()
            if (restoreFocus.current && document.activeElement === document.body) {
              trigger.focus({ preventScroll: true })
            }
          }}
        >
          <Dialog.Title className={styles.title}>{label} 선택</Dialog.Title>
          <Dialog.Description aria-live="polite">
            {describeSelection ? describeSelection(selected) : selected || '날짜를 선택해 주세요.'}
          </Dialog.Description>
          <div className={styles.navigation}>
            <button className={styles.month} type="button" aria-expanded={showWheels} onClick={toggle}>
              {year}년 {month}월
            </button>
            <Button aria-label="이전 달" disabled={dateAt(year, month, 1) <= min} onClick={() => showMonth(year, month - 1)}>
              ‹
            </Button>
            <Button aria-label="다음 달" disabled={dateAt(year, month, lastDay) >= max} onClick={() => showMonth(year, month + 1)}>
              ›
            </Button>
          </div>
          {showWheels ? (
            <div className={styles.wheels}>
              <DateWheel label="연도" value={year} values={years} onChange={y => showMonth(y, month)} onConfirm={returnToDays} />
              <DateWheel label="월" value={month} values={months} onChange={m => showMonth(year, m)} onConfirm={returnToDays} />
            </div>
          ) : (
            <div className={styles.days}>
              {Array.from(weekdays, name => <span key={name} aria-hidden="true">{name}</span>)}
              {range(1, lastDay + 1).map(d => {
                const date = dateAt(year, month, d)
                return (
                  <button
                    type="button"
                    key={date}
                    ref={cursor === date ? active : undefined}
                    tabIndex={cursor === date ? 0 : -1}
                    style={d === 1 ? { gridColumnStart: firstWeekday + 1 } : undefined}
                    disabled={date < min || date > max}
                    aria-label={`${year}년 ${month}월 ${d}일 ${weekdays[(firstWeekday + d - 1) % 7]}요일`}
                    aria-pressed={date === selected}
                    onClick={() => {
                      setCursor(date)
                      setSelected(date)
                    }}
                    onKeyDown={event => {
                      const offset = arrows[event.key]
                      if (!offset) return
                      event.preventDefault()
                      flushSync(() => setCursor(withinBounds(dateAt(year, month, d + offset))))
                      active.current?.focus()
                    }}
                  >
                    {d}
                  </button>
                )
              })}
            </div>
          )}
          <div className={styles.actions}>
            <Dialog.Close asChild><Button variant="weak">닫기</Button></Dialog.Close>
            {showWheels ? (
              <Button variant="fill" onClick={returnToDays}>선택</Button>
            ) : (
              <Dialog.Close asChild>
                <Button variant="fill" disabled={!selected} onClick={() => onChange(selected)}>확인</Button>
              </Dialog.Close>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
