import styles from './Button.module.css'
import { Primitive } from '@radix-ui/react-primitive'
import type { ComponentProps } from 'react'

export function Button({
  variant = 'ghost',
  className = '',
  ...props
}: ComponentProps<typeof Primitive.button> & { variant?: 'fill' | 'ghost' | 'weak' }) {
  return (
    <Primitive.button
      type="button"
      className={`${styles.button} ${styles[variant]} ${className}`}
      {...props}
    />
  )
}
