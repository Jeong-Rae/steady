import { SegmentedControl } from '@/s3d/SegmentedControl'
import { filters } from '@/backtest/trades/filters'

type TradeFilterControlProps = { value: string; onChange: (side: string) => void }

export function TradeFilterControl({ value, onChange }: TradeFilterControlProps) {
  return (
    <SegmentedControl size="large" aria-label="거래 구분" value={value} onChange={onChange}>
      {filters.map(({ value, label }) => (
        <SegmentedControl.Item key={value} value={value}>{label}</SegmentedControl.Item>
      ))}
    </SegmentedControl>
  )
}
