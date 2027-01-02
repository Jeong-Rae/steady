import { GridList } from '@/s3d/GridList'
import { useMoneyFormats } from '@/backtest/displayCurrency'
import { TradingDaySlider } from '@/backtest/performance/Chart/TradingDaySlider'
import styles from '@/backtest/performance/Chart/Chart.module.css'
import { useMemo } from 'react'
import { Money } from '@/backtest/Money'
import { Text } from '@/s3d/Text'
import { dateText } from '@/backtest/format'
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
  const stock = mode === 'price'
  const variablePrincipal = data[last].principal !== initialCash && mode !== 'baseline'
  const currency = result.currency
  const money = useMoneyFormats(result)

  const lot = result.series[index].candle.sharesPerOldShare ?? 1
  const splitLabel = lot > 1 ? `분할 반영 · ${lot}주 단위` : '분할 반영'
  const value = stock ? money.stockPrice(day.value) : money.equity(day.value)
  const profit = money.profit(day.profit).text
  return (
    <>
      <div className={styles.daily}>
        <time>{dateText(day.time)}</time>
        <Text weight="semibold">
          {stock ? '종가' : '마감 자산'} <Money value={value} />
        </Text>
        {stock && <span>{splitLabel}</span>}
        {!stock && (
          <span className={day.profit > 0 ? 'up' : day.profit < 0 ? 'down' : 'flat'}>
            매일 손익 {profit}
          </span>
        )}
        {!stock && (
          <span className={styles['initial-line']}>
            {variablePrincipal ? '누적 원금 ' + money.equity(day.principal).text : '시작 투자금'}
          </span>
        )}
        {mode === 'candle' && (
          <GridList column={4} className={styles.ohlc}>
            <GridList.Item>시작 {money.stockPrice(day.open).text}</GridList.Item>
            <GridList.Item>최고 {money.stockPrice(day.high).text}</GridList.Item>
            <GridList.Item>최저 {money.stockPrice(day.low).text}</GridList.Item>
            <GridList.Item>마감 {money.stockPrice(day.close).text}</GridList.Item>
          </GridList>
        )}
      </div>
      <TradingDaySlider
        data={data}
        mode={mode}
        initialCash={initialCash}
        currency={currency}
        money={money}
        index={index}
        valueText={day.time + ' ' + value.text + (stock ? ' ' + splitLabel : ' 매일 손익 ' + profit)}
        onCursorChange={onCursorChange}
      />
    </>
  )
}
