import { useMoneyFormats } from '@/backtest/displayCurrency'
import Decimal from 'decimal.js'
import { groupBy, orderBy } from 'es-toolkit'
import { List } from '@/s3d/List'
import { Numeral } from '@/s3d/Numeral'
import { Badge } from '@/s3d/Badge'
import { amount } from '@/backtest/format'
import { Money } from '@/backtest/Money'
import type { InvestmentResult, Fill } from '@/backtest/result'
import styles from '@/backtest/trades/TradeList/TradeList.module.css'

export function TradeList({ fills, result }: { fills: Fill[]; result: InvestmentResult }) {
  const newestFills = orderBy(fills, ['date'], ['desc'])
  const byMonth = groupBy(newestFills, fill => fill.date.slice(0, 7))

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
      left={<Badge>{sideLabel}</Badge>}
      contents={
        <List.Row.Texts
          top={<time dateTime={date}>{Number(month)}월 {Number(day)}일</time>}
          bottom={
            <span className={styles.details}>
              <span className={isBuy ? styles.buy : styles.sell}><Numeral>{amount(quantity)}</Numeral>주</span>
              <span aria-hidden="true">·</span>
              <span><Money value={money.stockPrice(Number(price))} /></span>
            </span>
          }
        />
      }
      right={
        <List.Row.Texts
          top="거래금액"
          bottom={<Money value={money.tradeTotal(total)} />}
          emphasis="bottom"
        />
      }
    />
  )
}
