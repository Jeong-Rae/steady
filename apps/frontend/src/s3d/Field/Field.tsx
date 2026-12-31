import type { ReactNode } from 'react'
import styles from '@/s3d/Field/Field.module.css'

type FieldProps = {
  label: string
  children: ReactNode
  className?: string
} & (
  | { htmlFor: string; labelId?: never; help?: ReactNode }
  | { labelId: string; htmlFor?: never; help?: never }
)

export function Field({ label, htmlFor, labelId, children, help, className }: FieldProps) {
  return (
    <div className={[styles.field, className].join(' ')}>
      {htmlFor ? <label htmlFor={htmlFor}>{label}</label> : <span id={labelId}>{label}</span>}
      {children}
      {help && <small id={htmlFor + '-help'} className={styles.help}>{help}</small>}
    </div>
  )
}
