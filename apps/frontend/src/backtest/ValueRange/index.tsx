import { amount } from '../format'
import styles from './ValueRange.module.css'

export function won(value: number, signed = false) {
  return (signed && value > 0 ? '+' : '') + amount(Math.sign(value) * Math.round(Math.abs(value))) + '원'
}

type Range = { min: number; max: number; value: number }

export function ValueRange({ label, range, signed = false }: {
  label: string; range?: Range; signed?: boolean
}) {
  const format = (value: number) => won(value, signed)
  return (
    <div className={styles['value-range']}>
      <span>{label}</span>
      {range && range.min !== range.max ? (
        <>
          <span>{format(range.min)}</span>
          <span className={styles['range-track']} title={format(range.value)}>
            <meter aria-label={label} min={range.min} max={range.max} value={range.value}
              aria-valuetext={format(range.value)} />
            <i style={{ left: (range.value - range.min) / (range.max - range.min) * 100 + '%' }} />
          </span>
          <span>{format(range.max)}</span>
        </>
      ) : <span className={styles['single-value']}>{range ? format(range.value) : '-'}</span>}
    </div>
  )
}
