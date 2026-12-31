import type { MoneyFormatter } from '@/backtest/format'
import styles from '@/backtest/ValueRange/ValueRange.module.css'

type Range = { min: number; max: number; value: number }

export function ValueRange({ label, range, formatValue }: {
  label: string; range?: Range; formatValue: MoneyFormatter
}) {
  const value = formatValue(range?.value).text
  return (
    <div className={styles['value-range']}>
      <span>{label}</span>
      {range && range.min !== range.max ? (
        <>
          <span>{formatValue(range.min).text}</span>
          <RangeMeter label={label} range={range} valueText={value} />
          <span>{formatValue(range.max).text}</span>
        </>
      ) : <span className={styles['single-value']}>{value}</span>}
    </div>
  )
}

function RangeMeter({ label, range, valueText }: { label: string; range: Range; valueText: string }) {
  const position = (range.value - range.min) / (range.max - range.min) * 100

  return (
    <span className={styles['range-track']} title={valueText}>
      <meter aria-label={label} min={range.min} max={range.max} value={range.value} aria-valuetext={valueText} />
      <i style={{ left: position + '%' }} />
    </span>
  )
}
