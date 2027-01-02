import { useMoneyFormats } from '@/backtest/displayCurrency'
import { TradingDaySlider } from '@/backtest/performance/Chart/TradingDaySlider'
import styles from '@/backtest/performance/Chart/Chart.module.css'
import { useMemo } from 'react'
import { Money } from '@/backtest/Money'
import { Text } from '@/s3d/Text'
import { dateText, format, percentageText } from '@/backtest/format'
import type { InvestmentResult } from '@/backtest/result'
import { chartData, type Mode } from '@/backtest/performance/equity'

type Props = {
  result: InvestmentResult
  initialCash: number
  buyOnContribution: boolean
  mode: Mode
  cursor: number | undefined
  onCursorChange: (index: number) => void
}

export default function Chart({ result, initialCash, buyOnContribution, mode, cursor, onCursorChange }: Props) {
  const data = useMemo(() => chartData(result, initialCash, mode, buyOnContribution), [result, initialCash, buyOnContribution, mode])
  const last = data.length - 1
  const index = Math.min(cursor ?? last, last)
  const day = data[index]
  const currency = result.currency
  const money = useMoneyFormats(result)

  let valueText: string
  let summary
  if (mode === 'price') {
    const lot = result.series[index].candle.sharesPerOldShare ?? 1
    const splitLabel = lot > 1 ? `분할 반영 · ${lot}주 단위` : '분할 반영'
    const price = money.stockPrice(day.value)
    valueText = `${day.time} ${price.text} ${splitLabel}`
    summary = (
      <>
        <Text weight="semibold">종가 <Money value={price} /></Text>
        <span>{splitLabel}</span>
      </>
    )
  } else if (mode === 'baseline') {
    const value = money.equity(day.close)
    const gain = money.profit(day.value).text
    const rate = percentageText(day.principal ? day.value / day.principal : null, { format: format.returnRate })
    const principal = money.equity(day.principal).text
    valueText = `${day.time} 누적 손익 ${gain} ${rate} 누적 원금 ${principal} 마감 자산 ${value.text}`
    summary = (
      <>
        <span className={day.value > 0 ? 'up' : day.value < 0 ? 'down' : 'flat'}>
          누적 손익 {gain} ({rate})
        </span>
        <span>누적 원금 {principal}</span>
        <span>마감 자산 {value.text}</span>
      </>
    )
  } else {
    const value = money.equity(day.close)
    const profit = money.profit(day.profit).text
    const variablePrincipal = data[last].principal !== initialCash
    valueText = `${day.time} ${value.text} 매일 손익 ${profit}`
    summary = (
      <>
        <Text weight="semibold">마감 자산 <Money value={value} /></Text>
        <span className={day.profit > 0 ? 'up' : day.profit < 0 ? 'down' : 'flat'}>
          매일 손익 {profit}
        </span>
        <span className={styles['initial-line']}>
          {variablePrincipal ? '누적 원금 ' + money.equity(day.principal).text : '시작 투자금'}
        </span>
      </>
    )
  }

  return (
    <>
      <div className={styles.daily}>
        <time>{dateText(day.time)}</time>
        {summary}
      </div>
      <TradingDaySlider
        key={data[0].time + data[last].time}
        data={data}
        mode={mode}
        initialCash={initialCash}
        currency={currency}
        money={money}
        index={index}
        valueText={valueText}
        onCursorChange={onCursorChange}
      />
    </>
  )
}
