import * as Radix from '@radix-ui/react-tabs'
import type { ComponentProps } from 'react'
import styles from './SegmentedControl.module.css'

type Props = Pick<ComponentProps<typeof Radix.Root>, 'value' | 'defaultValue' | 'children' | 'className'> & {
  onChange?: (value: string) => void
}

export function SegmentedControl({ onChange, ...props }: Props) {
  return <Radix.Root {...props} onValueChange={onChange} />
}

SegmentedControl.List = function List({ className = '', ...props }: ComponentProps<typeof Radix.List>) {
  return <Radix.List {...props} className={styles.list + ' ' + className} />
}
SegmentedControl.Item = Radix.Trigger
SegmentedControl.Content = Radix.Content
