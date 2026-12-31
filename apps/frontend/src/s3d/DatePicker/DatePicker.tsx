import { IconButton } from '../IconButton'
import { BottomActions } from '../BottomActions'
import { Input } from '../Input'
import * as Dialog from '@radix-ui/react-dialog'
import { range } from 'es-toolkit'
import { autoUpdate, flip, offset, shift, useFloating } from '@floating-ui/react-dom'
import { overlay, useOverlayData, type OverlayControllerComponent } from 'overlay-kit'
import { useId, useRef, useState, type AriaAttributes, type ComponentProps } from 'react'
import { flushSync } from 'react-dom'
import { BottomSheet, useBottomSheetLayout } from '../BottomSheet'
import { Button } from '../Button'
import { portalContainer } from '../portalContainer'
import { buildContext, useBooleanState } from 'react-simplikit'
import { DateWheel } from './DateWheel'
import { dateAt, isCalendarDate } from './date'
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
  const overlayId = useId()
  const expanded = !!useOverlayData()[overlayId]?.isOpen
  return (
    <Input
      id={id}
      aria-label={label}
      aria-invalid={props['aria-invalid']}
      aria-describedby={props['aria-describedby']}
      inputMode="numeric"
      placeholder="YYYY-MM-DD"
      required
      value={value}
      onChange={event => onChange(event.target.value.replace(/^(\d{4})(\d{2})(\d{2})$/, '$1-$2-$3'))}
      right={
        <IconButton
          icon="calendar"
          className={styles.trigger}
          aria-label={label + ' 달력 열기'}
          aria-haspopup="dialog"
          aria-expanded={expanded}
          onClick={({ currentTarget }) => {
            if (expanded) return overlay.unmount(overlayId)
            overlay.open(controller => (
              <Calendar {...props} trigger={currentTarget} controller={controller} />
            ), { overlayId })
          }}
        />
      }
    />
  )
}

const weekdays = '일월화수목금토'
const arrows: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }

function daysInMonth(year: number, month: number) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}

type CalendarProps = DatePickerProps & {
  trigger: HTMLButtonElement
  controller: ComponentProps<OverlayControllerComponent>
}

function Calendar({ value, min, max, label, onChange, trigger, controller }: CalendarProps) {
  const mobile = useBottomSheetLayout()
  const restoreFocus = useRef(true)
  const { refs, floatingStyles } = useFloating({
    elements: { reference: trigger },
    strategy: 'fixed',
    placement: 'right',
    middleware: [
      offset(8),
      flip({ fallbackPlacements: ['top-end', 'bottom-end', 'left'], padding: 8 }),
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

  const title = label + ' 선택'
  function focusDay(event: Event) {
    event.preventDefault()
    active.current?.focus()
  }

  const calendar = (
    <div className={styles.calendar}>
      <MonthNavigation {...{ year, month, lastDay, min, max, showMonth }}>
        <div className={styles.navigation}>
          <button className={styles.month} type="button" aria-expanded={showWheels} onClick={toggle}>
            {year}년 {month}월
          </button>
          <LastMonthButton />
          <NextMonthButton />
        </div>
      </MonthNavigation>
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
                <span>{d}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
  const size = mobile ? 'xlarge' : 'medium'
  const action = showWheels ? (
    <Button variant="fill" size={size} onClick={returnToDays}>선택</Button>
  ) : (
    <Dialog.Close asChild>
      <Button variant="fill" size={size} disabled={!selected} onClick={() => onChange(selected)}>확인</Button>
    </Dialog.Close>
  )

  if (mobile) {
    return (
      <BottomSheet
        controller={controller}
        trigger={trigger}
        title={title}
        initialFocus={active}
        footer={<BottomActions.Single>{action}</BottomActions.Single>}
      >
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
            <BottomActions.Double
              leftButton={<Dialog.Close asChild><Button variant="weak" size="medium">닫기</Button></Dialog.Close>}
              rightButton={action}
            />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

const [MonthNavigation, useMonthNavigation] = buildContext<{
  year: number
  month: number
  lastDay: number
  min: string
  max: string
  showMonth: (year: number, month: number) => void
}>('MonthNavigation')

function LastMonthButton() {
  const { year, month, min, showMonth } = useMonthNavigation()

  return (
    <IconButton
      icon="chevronLeft"
      aria-label="이전 달"
      disabled={dateAt(year, month, 1) <= min}
      onClick={() => showMonth(year, month - 1)}
    />
  )
}

function NextMonthButton() {
  const { year, month, lastDay, max, showMonth } = useMonthNavigation()

  return (
    <IconButton
      icon="chevronRight"
      aria-label="다음 달"
      disabled={dateAt(year, month, lastDay) >= max}
      onClick={() => showMonth(year, month + 1)}
    />
  )
}
