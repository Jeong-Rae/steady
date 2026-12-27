import styles from './Select.module.css'
import * as R from '@radix-ui/react-select'

export function Select<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: Record<T, string>
  onChange: (value: T) => void
}) {
  return (
    <R.Root value={value} onValueChange={onChange}>
      <R.Trigger aria-label={label} className={styles.select}>
        <R.Value />
      </R.Trigger>
      <R.Portal>
        <R.Content className={styles.menu} position="popper" sideOffset={6}>
          <R.Viewport>
            {(Object.keys(options) as T[]).map((key) => (
              <R.Item key={key} value={key} className={styles.option}>
                <span className={styles.indicator} aria-hidden="true">
                  <R.ItemIndicator>✓</R.ItemIndicator>
                </span>
                <R.ItemText>{options[key]}</R.ItemText>
              </R.Item>
            ))}
          </R.Viewport>
        </R.Content>
      </R.Portal>
    </R.Root>
  )
}
