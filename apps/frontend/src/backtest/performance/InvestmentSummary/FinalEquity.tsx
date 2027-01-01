import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Money } from '@/backtest/Money'
import { moneyFormatters } from '@/backtest/format'
import type { Currency } from '@/backtest/result'
import { SegmentedControl } from '@/s3d/SegmentedControl'
import { Text } from '@/s3d/Text'
import styles from '@/backtest/performance/InvestmentSummary/InvestmentSummary.module.css'

async function convert(amount: string, from: Currency, to: Currency, signal: AbortSignal) {
  const response = await fetch('/api/backtests/convert', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount, from, to }),
    signal,
  })
  if (!response.ok) throw new Error('환산 실패')
  const data = await response.json()
  if (typeof data.amount !== 'string' || !/^\d+(\.\d+)?$/.test(data.amount)) throw new Error('환산 금액 오류')
  return Number(data.amount)
}

export function FinalEquity({ amount, from }: { amount: string; from: Currency }) {
  const [currency, setCurrency] = useState(from)
  const conversion = useQuery({
    queryKey: ['finalEquity', amount, from, currency],
    queryFn: ({ signal }) => convert(amount, from, currency, signal),
    enabled: currency !== from,
    retry: false,
    gcTime: 0,
  })
  const value = currency === from ? Number(amount) : conversion.data

  return (
    <div>
      <Text as="dt" size="s" weight="medium" className={styles.asset}>
        최종 자산
        <SegmentedControl
          aria-label="최종 자산 통화"
          value={currency}
          onChange={value => {
            if (value === 'KRW' || value === 'USD') setCurrency(value)
          }}
        >
          <SegmentedControl.Item value="KRW" aria-label="원">₩</SegmentedControl.Item>
          <SegmentedControl.Item value="USD" aria-label="달러">$</SegmentedControl.Item>
        </SegmentedControl>
      </Text>
      <Text as="dd" size="xl" weight="bold">
        {conversion.isError
          ? <span role="alert">환산 실패</span>
          : <Money value={moneyFormatters(currency).equity(value)} unitClassName={styles.unit} />}
      </Text>
    </div>
  )
}
