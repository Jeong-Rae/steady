import type { Currency } from '@/backtest/result'
import { SegmentedControl } from '@/s3d/SegmentedControl'

type Props = { label: string; value: Currency; onChange: (currency: Currency) => void }

export function CurrencySelector({ label, value, onChange }: Props) {
  function select(currency: string) {
    if (currency === 'KRW' || currency === 'USD') onChange(currency)
  }

  return (
    <SegmentedControl aria-label={label} value={value} onChange={select}>
      <SegmentedControl.Item value="KRW" aria-label="원">₩</SegmentedControl.Item>
      <SegmentedControl.Item value="USD" aria-label="달러">$</SegmentedControl.Item>
    </SegmentedControl>
  )
}
