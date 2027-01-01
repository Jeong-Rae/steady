import { useMoneyFormats } from '@/backtest/displayCurrency'
import Decimal from 'decimal.js'
import { groupBy } from 'es-toolkit'
import { List } from '@/s3d/List'
import { Numeral } from '@/s3d/Numeral'
import { Text } from '@/s3d/Text'
import { amount } from '@/backtest/format'
import { Money } from '@/backtest/Money'
import type { InvestmentResult, Fill } from '@/backtest/result'
import styles from '@/backtest/trades/TradeList/TradeList.module.css'

export function TradeList({ fills, result }: { fills: Fill[]; result: InvestmentResult }) {
  const byMonth = groupBy(fills, fill => fill.date.slice(0, 7))

  const money = useMoneyFormats(result)

  return (
    <List label="거래 목록" divider scrollFog hideScrollbar>
      {Object.entries(byMonth).map(([month, trades]) => {
        const [year, monthNumber] = month.split('-')
        return (
          <List.Group key={month} label={`${year}년 ${Number(monthNumber)}월`}>
            {trades.map((fill, index) => <TradeItem key={fill.date + fill.side + index} fill={fill} money={money} />)}
          </List.Group>
        )
      })}
    </List>
  )
}

function TradeItem({ fill, money }: { fill: Fill; money: ReturnType<typeof useMoneyFormats> }) {
  const { date, side, price, quantity } = fill
  const [, month, day] = date.split('-')
  const isBuy = side === 'BUY'
  const sideLabel = isBuy ? '매수' : '매도'

  const total = new Decimal(price).times(quantity).toNumber()

  return (
    <List.Row
      title={
        <Text size="s" weight="medium">
          <time dateTime={date}>{Number(month)}월 {Number(day)}일</time>
        </Text>
      }
      description={
        <Text className={styles.details} size="xs">
          <span className={styles.side}>{sideLabel} </span>
          <span className={isBuy ? styles.buy : styles.sell} title={sideLabel}>
            <Numeral>{amount(quantity)}</Numeral>주
          </span>
          <span aria-hidden="true">·</span>
          <span><Money value={money.stockPrice(Number(price))} /></span>
        </Text>
      }
      right={
        <>
          <Text size="xs" className={styles.caption}>거래금액</Text>
          <Text size="s" weight="semibold"><Money value={money.tradeTotal(total)} /></Text>
        </>
      }
    />
  )
}
