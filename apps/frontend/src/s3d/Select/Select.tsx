import { HelpBubble } from '../HelpBubble'
import { portalContainer } from '../portalContainer'
import { useId, useRef, useState, type ReactNode } from 'react'
import { useBooleanState } from 'react-simplikit'
import styles from './Select.module.css'
import * as R from '@radix-ui/react-select'

export function Select<T extends string>({
  label,
  disabled,
  value,
  options,
  icons,
  descriptions,
  onChange,
}: {
  label: string
  disabled?: boolean
  value: NoInfer<T>
  options: Record<T, string>
  icons?: Record<NoInfer<T>, ReactNode>
  descriptions?: Record<NoInfer<T>, string>
  onChange: (value: NoInfer<T>) => void
}) {
  const id = useId()
  const iconLabel = icons && label + ': ' + options[value]
  const trigger = useRef<HTMLButtonElement>(null)
  const [container, setContainer] = useState<HTMLElement>()
  const [pointerSelected, { setTrue: markPointerSelection, setFalse: clearPointerSelection }] = useBooleanState()

  return (
    <R.Root
      disabled={disabled}
      value={value}
      onValueChange={onChange}
      onOpenChange={open => {
        if (open && trigger.current) setContainer(portalContainer(trigger.current))
      }}
    >
      <R.Trigger
        ref={trigger}
        aria-label={iconLabel ?? label}
        title={iconLabel}
        data-pointer-selected={pointerSelected || undefined}
        onBlur={clearPointerSelection}
        onKeyDown={clearPointerSelection}
        className={icons ? styles.iconTrigger : styles.select}
      >
        {icons ? icons[value] : <R.Value />}
      </R.Trigger>
      <R.Portal container={container}>
        <R.Content
          className={styles.menu}
          data-icons={icons ? '' : undefined}
          data-descriptions={descriptions ? '' : undefined}
          position="popper"
          sideOffset={icons ? 8 : 6}
          collisionPadding={8}
        >
          <R.Viewport>
            {(Object.keys(options) as T[]).map((key) => (
              <R.Item
                key={key}
                value={key}
                aria-describedby={descriptions ? id + key : undefined}
                className={styles.option}
                onPointerUp={icons ? markPointerSelection : undefined}
              >
                {icons?.[key]}
                <R.ItemText>{options[key]}</R.ItemText>
                {descriptions && <HelpBubble id={id + key} description={descriptions[key]} />}
                <R.ItemIndicator className={styles.check}>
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
