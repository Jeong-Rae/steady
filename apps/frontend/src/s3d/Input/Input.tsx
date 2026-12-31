import type { ComponentProps, ReactNode } from 'react'
import { Text } from '../Text'
import styles from './Input.module.css'

type InputProps = ComponentProps<'input'> & {
  suffix?: string
  right?: ReactNode
}

export function Input({ suffix, right, ...props }: InputProps) {
  return (
    <span className={styles.input} data-suffix={suffix}>
      <input {...props} />
      {suffix && <Text size="xs" weight="medium">{suffix}</Text>}
      {right}
    </span>
  )
}
