import * as Dialog from '@radix-ui/react-dialog'
import { range } from 'es-toolkit'
import { autoUpdate, flip, offset, shift, useFloating } from '@floating-ui/react-dom'
import { overlay, useOverlayData, type OverlayControllerComponent } from 'overlay-kit'
import { useId, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { BottomSheet, useBottomSheetLayout } from '../BottomSheet'
import { Button } from '../Button'
import { portalContainer } from '../portalContainer'
import { useBooleanState } from 'react-simplikit'
import { DateWheel } from './DateWheel'
import { dateAt } from './date'
import styles from './DatePicker.module.css'

export type CalendarOverlay = {
  trigger: HTMLButtonElement
  controller: ComponentProps<OverlayControllerComponent>
}

type CalendarButtonProps = {
  label: string
  children: (overlay: CalendarOverlay) => ReactNode
}

export function CalendarButton({ label, children }: CalendarButtonProps) {
  const overlayId = useId()
  const expanded = !!useOverlayData()[overlayId]?.isOpen
  return (
    <button
      type="button"
      aria-label={label + ' 달력 열기'}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      onClick={({ currentTarget }) => {
        if (expanded) return overlay.unmount(overlayId)
        overlay.open(controller => (
          children({ trigger: currentTarget, controller })
        ), { overlayId })
      }}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        <rect x="3" y="5" width="18" height="16" rx="3" />
        <path d="M8 3v4m8-4v4M3 10h18M8 15h2" />
      </svg>
    </button>
  )
}

const weekdays = '일월화수목금토'
const arrows: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }

function daysInMonth(year: number, month: number) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}

function rangePosition(date: string, start: string, end?: string) {
  if (!start || !end || start === end || date < start || date > end) return
  if (date === start) return 'start'
  if (date === end) return 'end'
  return 'middle'
}

type CalendarProps = CalendarOverlay & {
  label: string
  min: string
  max: string
  initialDate?: string
  start: string
  end?: string
  onSelect: (date: string) => void
  onConfirm: () => void
  header?: (jump: (date: string) => void) => ReactNode
}

export function Calendar({ start, end, initialDate, min, max, label, onSelect, onConfirm, header, trigger, controller }: CalendarProps) {
  const mobile = useBottomSheetLayout()
  const restoreFocus = useRef(true)
  const { refs, floatingStyles } = useFloating({
    elements: { reference: trigger },
    strategy: 'fixed',
    placement: 'bottom-end',
    middleware: [
      offset(8),
      flip({ fallbackPlacements: ['top-end', 'right', 'left'], crossAxis: false, padding: 8 }),
      shift({ padding: 8, crossAxis: true }),
    ],
    whileElementsMounted: autoUpdate,
  })

  function withinBounds(date: string) {
    if (date < min) return min
    if (date > max) return max
    return date
  }

  const [cursor, setCursor] = useState(() => withinBounds(initialDate || start || end || max))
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

  const title = label + ' 선택'
  function focusDay(event: Event) {
    event.preventDefault()
    active.current?.focus()
  }

  const calendar = (
    <div className={styles.calendar}>
      {header?.(date => {
        hideWheels()
        setCursor(date)
      })}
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
        <div className={styles.days} data-period={end !== undefined || undefined}>
          {Array.from(weekdays, name => <span key={name} aria-hidden="true">{name}</span>)}
          {range(1, lastDay + 1).map(d => {
            const date = dateAt(year, month, d)
            const position = rangePosition(date, start, end)
            const weekday = (firstWeekday + d - 1) % 7
            return (
              <button
                type="button"
                key={date}
                data-weekday={weekday}
                ref={cursor === date ? active : undefined}
                tabIndex={cursor === date ? 0 : -1}
                style={d === 1 ? { gridColumnStart: firstWeekday + 1 } : undefined}
                disabled={date < min || date > max}
                aria-label={`${year}년 ${month}월 ${d}일 ${weekdays[weekday]}요일`}
                aria-pressed={date === start || date === end || position === 'middle'}
                data-range={position}
                onClick={() => {
                  setCursor(date)
                  onSelect(date)
                }}
                onKeyDown={event => {
                  const offset = arrows[event.key]
                  if (!offset) return
                  event.preventDefault()
                  flushSync(() => setCursor(withinBounds(dateAt(year, month, d + offset))))
                  active.current?.focus()
                }}
              >
                <span>{d}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
  const action = showWheels ? (
    <Button variant="fill" onClick={returnToDays}>선택</Button>
  ) : (
    <Dialog.Close asChild>
      <Button variant="fill" disabled={!start || end === ''} onClick={onConfirm}>확인</Button>
    </Dialog.Close>
  )

  if (mobile) {
    return (
      <BottomSheet controller={controller} trigger={trigger} title={title} initialFocus={active} footer={action}>
        {calendar}
      </BottomSheet>
    )
  }

  return (
    <Dialog.Root open={controller.isOpen} modal={false} onOpenChange={controller.unmount}>
      <Dialog.Portal container={portalContainer(trigger)}>
        <Dialog.Content
          aria-describedby={undefined}
          ref={refs.setFloating}
          style={floatingStyles}
          className={styles.popover}
          onInteractOutside={event => {
            if (trigger.contains(event.target as Node)) event.preventDefault()
            else restoreFocus.current = false
          }}
          onOpenAutoFocus={focusDay}
          onCloseAutoFocus={event => {
            event.preventDefault()
            if (restoreFocus.current && document.activeElement === document.body) {
              trigger.focus({ preventScroll: true })
            }
          }}
        >
          <Dialog.Title asChild><span hidden>{title}</span></Dialog.Title>
          {calendar}
          <div className={styles.actions}>
            <Dialog.Close asChild><Button variant="weak">닫기</Button></Dialog.Close>
            {action}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
