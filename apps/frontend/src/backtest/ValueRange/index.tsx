import { moneyText, type MoneyFormat } from '../format'
import styles from './ValueRange.module.css'

type Range = { min: number; max: number; value: number }

export function ValueRange({ label, range, format }: {
  label: string; range?: Range; format: MoneyFormat
}) {
  const value = moneyText(range?.value, format)
  return (
    <div className={styles['value-range']}>
      <span>{label}</span>
      {range && range.min !== range.max ? (
        <>
          <span>{moneyText(range.min, format)}</span>
          <span className={styles['range-track']} title={value}>
            <meter aria-label={label} min={range.min} max={range.max} value={range.value}
              aria-valuetext={value} />
            <i style={{ left: (range.value - range.min) / (range.max - range.min) * 100 + '%' }} />
          </span>
          <span>{moneyText(range.max, format)}</span>
        </>
      ) : <span className={styles['single-value']}>{value}</span>}
    </div>
  )
}
