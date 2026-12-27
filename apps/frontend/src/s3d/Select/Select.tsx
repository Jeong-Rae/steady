import type { ReactNode } from 'react'
import { useBooleanState } from 'react-simplikit'
import styles from './Select.module.css'
import * as R from '@radix-ui/react-select'

export function Select<T extends string>({
  label,
  disabled,
  value,
  options,
  icons,
  onChange,
}: {
  label: string
  disabled?: boolean
  value: T
  options: Record<T, string>
  icons?: Record<T, ReactNode>
  onChange: (value: T) => void
}) {
  const [pointerSelected, { setTrue: markPointerSelection, setFalse: clearPointerSelection }] = useBooleanState()

  return (
    <R.Root disabled={disabled} value={value} onValueChange={onChange}>
      <R.Trigger
        aria-label={icons ? label + ': ' + options[value] : label}
        title={icons && label + ': ' + options[value]}
        data-pointer-selected={pointerSelected || undefined}
        onBlur={clearPointerSelection}
        onKeyDown={clearPointerSelection}
        className={icons ? styles.iconTrigger : styles.select}
      >
        {icons ? icons[value] : <R.Value />}
      </R.Trigger>
      <R.Portal>
        <R.Content
          className={styles.menu}
          data-icons={icons ? '' : undefined}
          position="popper"
          sideOffset={icons ? 8 : 6}
          collisionPadding={8}
        >
          <R.Viewport>
            {(Object.keys(options) as T[]).map((key) => (
              <R.Item
                key={key}
                value={key}
                className={styles.option}
                onPointerUp={icons ? markPointerSelection : undefined}
              >
                {icons?.[key]}
                <R.ItemText>{options[key]}</R.ItemText>
                <R.ItemIndicator>
                  <span aria-hidden="true">✓</span>
                </R.ItemIndicator>
              </R.Item>
            ))}
          </R.Viewport>
        </R.Content>
      </R.Portal>
    </R.Root>
  )
}
