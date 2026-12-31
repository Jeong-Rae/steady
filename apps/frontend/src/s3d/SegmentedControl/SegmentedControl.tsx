import * as Radix from '@radix-ui/react-radio-group'
import type { ComponentProps } from 'react'
import styles from '@/s3d/SegmentedControl/SegmentedControl.module.css'

type Props = Omit<ComponentProps<typeof Radix.Root>, 'value' | 'defaultValue' | 'onValueChange' | 'onChange'> & {
  size?: 'small' | 'large'
  alignment?: 'fixed' | 'fluid'
} & (
  | { value: string; defaultValue?: never; onChange: (value: string) => void }
  | { value?: never; defaultValue: string; onChange?: (value: string) => void }
)

export function SegmentedControl({
  onChange,
  size = 'small',
  alignment = 'fixed',
  className = '',
  onFocus,
  ...props
}: Props) {
  return (
    <Radix.Root
      {...props}
      onValueChange={onChange}
      className={`${styles.list} ${styles[size]} ${styles[alignment]} ${className}`}
      onFocus={event => {
        onFocus?.(event)
        if (alignment === 'fluid' && event.target !== event.currentTarget) {
          event.target.scrollIntoView({ block: 'nearest', inline: 'nearest' })
        }
      }}
    />
  )
}

SegmentedControl.Item = Radix.Item
