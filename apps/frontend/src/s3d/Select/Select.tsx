import { HelpBubble } from '@/s3d/HelpBubble'
import { portalContainer } from '@/s3d/portalContainer'
import { overlay } from 'overlay-kit'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useBooleanState } from 'react-simplikit'
import styles from '@/s3d/Select/Select.module.css'
import * as R from '@radix-ui/react-select'

const hoverPointer = window.matchMedia('(hover: hover) and (pointer: fine)')

export function Select<T extends string>({
  label,
  id,
  disabled,
  value,
  options,
  icons,
  descriptions,
  onChange,
}: {
  label: string
  id?: string
  disabled?: boolean
  value: NoInfer<T>
  options: Record<T, string>
  icons?: Record<NoInfer<T>, ReactNode>
  descriptions?: Record<NoInfer<T>, string>
  onChange: (value: NoInfer<T>) => void
}) {
  const keyboard = useRef(false)
  const help = useRef<{ anchor: HTMLElement; id: string } | null>(null)

  function hideHelp() {
    if (help.current) overlay.unmount(help.current.id)
    help.current = null
  }

  useEffect(() => hideHelp, [])

  function showHelp(anchor: HTMLElement, key: T) {
    if (!descriptions || help.current?.anchor === anchor) return
    hideHelp()
    const menu = anchor.closest<HTMLElement>('[role="listbox"]')!
    const { left, right } = menu.getBoundingClientRect()
    // 양옆이 좁으면 다른 선택지를 가리지 않도록 목록 바깥에 띄웁니다.
    const beside = Math.max(left, window.innerWidth - right) >= 240
    const id = overlay.open(() => (
      <HelpBubble anchor={beside ? anchor : menu} side={beside ? 'right' : 'top'} description={descriptions[key]} />
    ))
    help.current = { anchor, id }
  }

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
        if (!open) hideHelp()
        if (open && trigger.current) setContainer(portalContainer(trigger.current))
      }}
    >
      <R.Trigger
        id={id}
        ref={trigger}
        aria-label={iconLabel ?? label}
        title={iconLabel}
        data-pointer-selected={pointerSelected || undefined}
        onBlur={clearPointerSelection}
        onPointerDown={() => { keyboard.current = false }}
        onKeyDown={() => {
          keyboard.current = true
          clearPointerSelection()
        }}
        className={icons ? styles.iconTrigger : styles.select}
      >
        {icons ? icons[value] : <R.Value />}
      </R.Trigger>
      <R.Portal container={container}>
        <R.Content
          className={styles.menu}
          onKeyDown={() => { keyboard.current = true }}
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
                aria-description={descriptions?.[key]}
                onPointerMove={event => {
                  keyboard.current = false
                  if (hoverPointer.matches && event.pointerType === 'mouse') showHelp(event.currentTarget, key)
                }}
                onPointerLeave={event => {
                  if (hoverPointer.matches && event.pointerType === 'mouse') hideHelp()
                }}
                onFocus={event => {
                  if (keyboard.current) showHelp(event.currentTarget, key)
                }}
                className={styles.option}
                onPointerUp={event => {
                  if ((event.target as Element).closest('[data-help]')) {
                    event.preventDefault()
                    showHelp(event.currentTarget, key)
                  } else if (icons) markPointerSelection()
                }}
                onClick={event => {
                  if ((event.target as Element).closest('[data-help]')) event.preventDefault()
                }}
              >
                {icons?.[key]}
                <R.ItemText>{options[key]}</R.ItemText>
                <R.ItemIndicator className={styles.check}>
                  <span aria-hidden="true">✓</span>
                </R.ItemIndicator>
                {descriptions && (
                  <span data-help="" aria-hidden="true" className={styles.help}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor">
                      <circle cx="8" cy="8" r="6.8" strokeWidth="1.4" />
                      <path d="M6 6a2 2 0 1 1 3 1.7Q8 8.2 8 9M8 11.3v.1" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </span>
                )}
              </R.Item>
            ))}
          </R.Viewport>
        </R.Content>
      </R.Portal>
    </R.Root>
  )
}
