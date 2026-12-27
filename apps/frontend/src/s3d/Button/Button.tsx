import styles from './Button.module.css'
import { Primitive } from '@radix-ui/react-primitive'
import type { ComponentProps } from 'react'

export function Button({
  appearance = 'ghost',
  className = '',
  ...props
}: ComponentProps<typeof Primitive.button> & { appearance?: 'fill' | 'ghost' | 'soft' }) {
  return (
    <Primitive.button
      type="button"
      className={`${styles.button} ${styles[appearance]} ${className}`}
      {...props}
    />
  )
}
