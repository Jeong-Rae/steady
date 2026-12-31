import * as Radix from '@radix-ui/react-tabs'
import type { ComponentProps } from 'react'
import styles from './SegmentedControl.module.css'

type Props = Omit<ComponentProps<typeof Radix.Root>, 'value' | 'defaultValue' | 'onValueChange' | 'onChange'> & (
  | { value: string; defaultValue?: never; onChange: (value: string) => void }
  | { value?: never; defaultValue: string; onChange?: (value: string) => void }
)

export function SegmentedControl({ onChange, ...props }: Props) {
  return <Radix.Root {...props} onValueChange={onChange} />
}

type ListProps = ComponentProps<typeof Radix.List> & {
  size?: 'small' | 'large'
  alignment?: 'fixed' | 'fluid'
}

SegmentedControl.List = function List({
  size = 'small',
  alignment = 'fixed',
  className = '',
  onFocus,
  ...props
}: ListProps) {
  return (
    <Radix.List
      {...props}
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
SegmentedControl.Item = Radix.Trigger
SegmentedControl.Content = Radix.Content
