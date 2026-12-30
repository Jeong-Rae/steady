import Decimal from 'decimal.js'
import { groupBy } from 'es-toolkit'
import { List } from '~/List'
import { Numeral } from '~/Numeral'
import { Text } from '~/Text'
import { useMoneyFormats } from '../../displayCurrency'
import { amount, type MoneyFormat } from '../../format'
import { Money } from '../../Money'
import type { Currency, Fill } from '../../result'
import styles from './TradeList.module.css'

export function TradeList({ fills, currency }: { fills: Fill[]; currency: Currency }) {
  const byMonth = groupBy(fills, fill => fill.date.slice(0, 7))

  const format = useMoneyFormats(currency).stockPrice

  return (
    <List label="거래 목록" divider scrollFog hideScrollbar>
      {Object.entries(byMonth).map(([month, trades]) => {
        const [year, monthNumber] = month.split('-')
        return (
          <List.Group key={month} label={`${year}년 ${Number(monthNumber)}월`}>
            {trades.map(fill => <TradeItem key={fill.date + fill.side} fill={fill} format={format} />)}
          </List.Group>
        )
      })}
    </List>
  )
}

function TradeItem({ fill, format }: { fill: Fill; format: MoneyFormat }) {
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
          <span><Money value={Number(price)} format={format} /></span>
        </Text>
      }
      right={
        <>
          <Text size="xs" className={styles.caption}>거래금액</Text>
          <Text size="s" weight="semibold"><Money value={total} format={format} /></Text>
        </>
      }
    />
  )
}
