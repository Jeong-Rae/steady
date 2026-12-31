import { clamp } from 'es-toolkit'
import { useLayoutEffect, useRef } from 'react'
import styles from '@/s3d/DatePicker/DatePicker.module.css'

type DateWheelProps = {
  label: '연도' | '월'
  values: number[]
  value: number
  onChange: (value: number) => void
  onConfirm: () => void
}

export function DateWheel({ label, values, value, onChange, onConfirm }: DateWheelProps) {
  const wheel = useRef<HTMLDivElement>(null)
  const unit = label === '연도' ? '년' : '월'
  const min = values[0]
  const max = values[values.length - 1]

  useLayoutEffect(() => {
    const list = wheel.current!
    const height = list.firstElementChild!.clientHeight
    const index = value - min
    // 스크롤 중에는 브라우저의 관성과 스냅을 유지합니다.
    if (Math.round(list.scrollTop / height) !== index) list.scrollTop = index * height
  }, [min, value])

  return (
    <div
      ref={wheel}
      className={styles.wheel}
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 숫자 input 안에는 스크롤할 휠 항목을 넣을 수 없습니다.
      role="spinbutton"
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={value + unit}
      tabIndex={0}
      onScroll={({ currentTarget }) => {
        const index = Math.round(currentTarget.scrollTop / currentTarget.firstElementChild!.clientHeight)
        const next = clamp(min + index, min, max)
        if (next !== value) onChange(next)
      }}
      onKeyDown={event => {
        switch (event.key) {
          case 'ArrowDown': onChange(Math.min(value + 1, max)); break
          case 'ArrowUp': onChange(Math.max(value - 1, min)); break
          case 'Home': onChange(min); break
          case 'End': onChange(max); break
          case 'Enter':
          case ' ': onConfirm(); break
          default: return
        }
        event.preventDefault()
      }}
    >
      {values.map(item => (
        <WheelItem key={item} item={item} unit={unit} {...{ value, onChange, onConfirm }} />
      ))}
    </div>
  )
}

type WheelItemProps = Pick<DateWheelProps, 'value' | 'onChange' | 'onConfirm'> & { item: number; unit: string }

function WheelItem({ item, unit, value, onChange, onConfirm }: WheelItemProps) {
  return (
    <div
      aria-hidden="true"
      data-selected={item === value}
      onClick={() => item === value ? onConfirm() : onChange(item)}
    >
      {item}{unit}
    </div>
  )
}
