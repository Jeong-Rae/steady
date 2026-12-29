import styles from './Button.module.css'
import { Primitive } from '@radix-ui/react-primitive'
import type { ComponentProps } from 'react'

type NativeButton = ComponentProps<typeof Primitive.button>
type ButtonProps = Omit<NativeButton, 'aria-pressed'> & (
  | { variant: 'weak'; pressed: boolean; 'aria-pressed'?: never }
  | { variant?: 'fill' | 'ghost' | 'weak'; pressed?: never; 'aria-pressed'?: NativeButton['aria-pressed'] }
)

export function Button({
  pressed,
  'aria-pressed': nativePressed,
  variant = 'ghost',
  className = '',
  ...props
}: ButtonProps) {
  return (
    <Primitive.button
      type="button"
      aria-pressed={pressed ?? nativePressed}
      className={`${styles.button} ${styles[variant]} ${className}`}
      {...props}
    />
  )
}
