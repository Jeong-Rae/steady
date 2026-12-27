import type { ComponentProps } from 'react'
import styles from './UnitInput.module.css'

export function UnitInput({ unit, ...props }: ComponentProps<'input'> & { unit: string }) {
  return (
    <span className={styles.input}>
      <input inputMode="numeric" {...props} />
      {unit}
    </span>
  )
}
