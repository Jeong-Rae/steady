import { Icon } from '@/s3d/Icon'
import { HelpBubble } from '@/s3d/HelpBubble'
import { portalContainer } from '@/s3d/portalContainer'
import { overlay } from 'overlay-kit'
import { useEffect, useRef, useState, type ReactNode, type Ref } from 'react'
import { buildContext, useBooleanState } from 'react-simplikit'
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
  const interaction = useSelectInteraction()
  const iconLabel = icons && label + ': ' + options[value]
  const trigger = useRef<HTMLButtonElement>(null)
  const [container, setContainer] = useState<HTMLElement>()

  return (
    <R.Root
      disabled={disabled}
      value={value}
      onValueChange={onChange}
      onOpenChange={open => {
        if (!open) interaction.hideHelp()
        if (open && trigger.current) setContainer(portalContainer(trigger.current))
      }}
    >
      <SelectInteraction {...interaction}>
        <SelectTrigger ref={trigger} id={id} label={label} iconLabel={iconLabel}>
          {icons ? icons[value] : <R.Value />}
        </SelectTrigger>
        <R.Portal container={container}>
          <R.Content
            className={styles.menu}
            onKeyDown={interaction.markKeyboardInput}
            data-icons={icons ? '' : undefined}
            data-descriptions={descriptions ? '' : undefined}
            position="popper"
            sideOffset={icons ? 8 : 6}
            collisionPadding={8}
          >
            <R.Viewport>
              {(Object.keys(options) as T[]).map((key) => (
                <SelectOption
                  key={key}
                  value={key}
                  label={options[key]}
                  icon={icons?.[key]}
                  description={descriptions?.[key]}
                  withIcons={!!icons}
                />
              ))}
            </R.Viewport>
          </R.Content>
        </R.Portal>
      </SelectInteraction>
    </R.Root>
  )
}

function useSelectInteraction() {
  const [pointerSelected, { setTrue: markPointerSelection, setFalse: clearPointerSelection }] = useBooleanState()

  const keyboard = useRef(false)

  function markPointerInput() {
    keyboard.current = false
  }

  function markKeyboardInput() {
    keyboard.current = true
  }

  const help = useRef<{ anchor: HTMLElement; id: string } | null>(null)

  function hideHelp() {
    if (help.current) overlay.unmount(help.current.id)
    help.current = null
  }

  useEffect(() => hideHelp, [])

  function showHelp(anchor: HTMLElement, description?: string) {
    if (description === undefined || help.current?.anchor === anchor) return
    hideHelp()
    const menu = anchor.closest<HTMLElement>('[role="listbox"]')!
    const { left, right } = menu.getBoundingClientRect()
    // 양옆이 좁으면 다른 선택지를 가리지 않도록 목록 바깥에 띄웁니다.
    const beside = Math.max(left, window.innerWidth - right) >= 240
    const id = overlay.open(() => (
      <HelpBubble anchor={beside ? anchor : menu} side={beside ? 'right' : 'top'} description={description} />
    ))
    help.current = { anchor, id }
  }

  return {
    pointerSelected, markPointerSelection, clearPointerSelection,
    markPointerInput, markKeyboardInput, isKeyboardInput: () => keyboard.current,
    showHelp, hideHelp,
  }
}

const [SelectInteraction, useInteraction] = buildContext<ReturnType<typeof useSelectInteraction>>('SelectInteraction')

type SelectTriggerProps = {
  ref: Ref<HTMLButtonElement>
  id?: string
  label: string
  iconLabel?: string
  children: ReactNode
}

function SelectTrigger({ ref, id, label, iconLabel, children }: SelectTriggerProps) {
  const { pointerSelected, clearPointerSelection, markPointerInput, markKeyboardInput } = useInteraction()

  return (
    <R.Trigger
      id={id}
      ref={ref}
      aria-label={iconLabel ?? label}
      title={iconLabel}
      data-pointer-selected={pointerSelected || undefined}
      onBlur={clearPointerSelection}
      onPointerDown={markPointerInput}
      onKeyDown={() => {
        markKeyboardInput()
        clearPointerSelection()
      }}
      className={iconLabel ? styles.iconTrigger : styles.select}
    >
      {children}
    </R.Trigger>
  )
}

type SelectOptionProps = {
  value: string
  label: string
  icon?: ReactNode
  description?: string
  withIcons: boolean
}

function SelectOption({ value, label, icon, description, withIcons }: SelectOptionProps) {
  const { markPointerInput, isKeyboardInput, markPointerSelection, showHelp, hideHelp } = useInteraction()

  return (
    <R.Item
      value={value}
      aria-description={description}
      onPointerMove={event => {
        markPointerInput()
        if (hoverPointer.matches && event.pointerType === 'mouse') showHelp(event.currentTarget, description)
      }}
      onPointerLeave={event => {
        if (hoverPointer.matches && event.pointerType === 'mouse') hideHelp()
      }}
      onFocus={event => {
        if (isKeyboardInput()) showHelp(event.currentTarget, description)
      }}
      className={styles.option}
      onPointerUp={event => {
        if ((event.target as Element).closest('[data-help]')) {
          event.preventDefault()
          showHelp(event.currentTarget, description)
        } else if (withIcons) markPointerSelection()
      }}
      onClick={event => {
        if ((event.target as Element).closest('[data-help]')) event.preventDefault()
      }}
    >
      {icon}
      <R.ItemText>{label}</R.ItemText>
      <R.ItemIndicator className={styles.check}>
        <Icon name="check" size={14} />
      </R.ItemIndicator>
      {description !== undefined && (
        <span data-help="" aria-hidden="true" className={styles.help}>
          <Icon name="help" size={16} />
        </span>
      )}
    </R.Item>
  )
}
