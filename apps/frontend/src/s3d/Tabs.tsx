import * as Radix from '@radix-ui/react-tabs'
import type { ComponentProps } from 'react'
import styles from './Tabs.module.css'

export const Root = Radix.Root
export const Content = Radix.Content
export const Trigger = Radix.Trigger
export function List({ className = '', ...props }: ComponentProps<typeof Radix.List>) {
  return <Radix.List {...props} className={styles.list + ' ' + className} />
}
