import styles from '@/s3d/Button/Button.module.css'
import { Primitive } from '@radix-ui/react-primitive'
import type { ComponentProps } from 'react'

type NativeButton = ComponentProps<typeof Primitive.button>
type ButtonProps = Omit<NativeButton, 'aria-pressed'> & {
  size?: 'small' | 'medium' | 'large' | 'xlarge'
  loading?: boolean
} & (
  | { variant: 'weak'; pressed: boolean; 'aria-pressed'?: never }
  | { variant?: 'fill' | 'ghost' | 'weak'; pressed?: never; 'aria-pressed'?: NativeButton['aria-pressed'] }
)

export function Button({
  pressed,
  'aria-pressed': nativePressed,
  'aria-busy': busy,
  variant = 'ghost',
  size = variant === 'fill' ? 'medium' : 'small',
  loading = false,
  disabled,
  className = '',
  ...props
}: ButtonProps) {
  return (
    <Primitive.button
      type="button"
      disabled={loading || disabled}
      aria-busy={loading || busy}
      aria-pressed={pressed ?? nativePressed}
      className={`${styles.button} ${styles[variant]} ${styles[size]} ${className}`}
      {...props}
    />
  )
}
