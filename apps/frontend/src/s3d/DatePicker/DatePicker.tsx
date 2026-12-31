import { IconButton } from '@/s3d/IconButton'
import { BottomActions } from '@/s3d/BottomActions'
import { Input } from '@/s3d/Input'
import * as Dialog from '@radix-ui/react-dialog'
import { range } from 'es-toolkit'
import { autoUpdate, flip, offset, shift, useFloating } from '@floating-ui/react-dom'
import { overlay, useOverlayData, type OverlayControllerComponent } from 'overlay-kit'
import { useId, useRef, useState, type AriaAttributes, type ComponentProps } from 'react'
import { flushSync } from 'react-dom'
import { BottomSheet, useBottomSheetLayout } from '@/s3d/BottomSheet'
import { Button } from '@/s3d/Button'
import { portalContainer } from '@/s3d/portalContainer'
import { MonthNavigation, useMonthNavigation } from '@/s3d/DatePicker/monthNavigation'
import { useBooleanState } from 'react-simplikit'
import { CalendarDays } from '@/s3d/DatePicker/CalendarDays'
import { DateWheel } from '@/s3d/DatePicker/DateWheel'
import { dateAt, isCalendarDate } from '@/s3d/DatePicker/date'
import styles from '@/s3d/DatePicker/DatePicker.module.css'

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
      right={<OpenCalendarButton {...props} />}
    />
  )
}

function OpenCalendarButton(props: DatePickerProps) {
  const overlayId = useId()
  const expanded = !!useOverlayData()[overlayId]?.isOpen

  return (
    <IconButton
      icon="calendar"
      className={styles.trigger}
      aria-label={props.label + ' 달력 열기'}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      onClick={({ currentTarget }) => {
        if (expanded) return overlay.unmount(overlayId)
        overlay.open(controller => (
          <Calendar {...props} trigger={currentTarget} controller={controller} />
        ), { overlayId })
      }}
    />
  )
}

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

  function selectDate(date: string) {
    setCursor(date)
    setSelected(date)
  }

  function moveFocus(date: string) {
    flushSync(() => setCursor(withinBounds(date)))
    active.current?.focus()
  }

  const calendar = (
    <div className={styles.calendar}>
      <MonthNavigation {...{ year, month, lastDay, min, max, showMonth }}>
        <div className={styles.navigation}>
          <ToggleMonthPickerButton expanded={showWheels} onToggle={toggle} />
          <LastMonthButton />
          <NextMonthButton />
        </div>
        {showWheels ? (
          <YearMonthWheels onConfirm={returnToDays} />
        ) : (
          <CalendarDays
            cursor={cursor}
            selected={selected}
            active={active}
            onSelect={selectDate}
            onMove={moveFocus}
          />
        )}
      </MonthNavigation>
    </div>
  )
  const size = mobile ? 'xlarge' : 'medium'
  const action = showWheels
    ? <ConfirmMonthButton size={size} onConfirm={returnToDays} />
    : <ConfirmDateButton size={size} selected={selected} onConfirm={onChange} />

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
              leftButton={<CloseCalendarButton />}
              rightButton={action}
            />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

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

function ToggleMonthPickerButton({ expanded, onToggle }: { expanded: boolean; onToggle: () => void }) {
  const { year, month } = useMonthNavigation()

  return (
    <button className={styles.month} type="button" aria-expanded={expanded} onClick={onToggle}>
      {year}년 {month}월
    </button>
  )
}

function YearMonthWheels({ onConfirm }: { onConfirm: () => void }) {
  const { year, month, min, max, showMonth } = useMonthNavigation()
  const [firstYear, firstMonth] = min.split('-').map(Number)
  const [lastYear, lastMonth] = max.split('-').map(Number)
  const years = range(firstYear, lastYear + 1)
  const months = range(year === firstYear ? firstMonth : 1, year === lastYear ? lastMonth + 1 : 13)

  return (
    <div className={styles.wheels}>
      <DateWheel label="연도" value={year} values={years} onChange={y => showMonth(y, month)} onConfirm={onConfirm} />
      <DateWheel label="월" value={month} values={months} onChange={m => showMonth(year, m)} onConfirm={onConfirm} />
    </div>
  )
}

type ActionSize = 'xlarge' | 'medium'

function ConfirmMonthButton({ size, onConfirm }: { size: ActionSize; onConfirm: () => void }) {
  return <Button variant="fill" size={size} onClick={onConfirm}>선택</Button>
}

type ConfirmDateButtonProps = { size: ActionSize; selected: string; onConfirm: (date: string) => void }

function ConfirmDateButton({ size, selected, onConfirm }: ConfirmDateButtonProps) {
  return (
    <Dialog.Close asChild>
      <Button variant="fill" size={size} disabled={!selected} onClick={() => onConfirm(selected)}>확인</Button>
    </Dialog.Close>
  )
}

function CloseCalendarButton() {
  return (
    <Dialog.Close asChild>
      <Button variant="weak" size="medium">닫기</Button>
    </Dialog.Close>
  )
}
