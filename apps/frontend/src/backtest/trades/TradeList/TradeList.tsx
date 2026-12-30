import Decimal from 'decimal.js'
import { groupBy } from 'es-toolkit'
import { Separated } from 'react-simplikit'
import { Divider } from '~/Divider'
import { LabeledDivider } from '~/LabeledDivider'
import { Numeral } from '~/Numeral'
import { Text } from '~/Text'
import { amount, moneyUnit, type Unit } from '../../format'
import { Money } from '../../Money'
import type { Currency, Fill } from '../../result'
import styles from './TradeList.module.css'

export function TradeList({ fills, currency }: { fills: Fill[]; currency: Currency }) {
  const byMonth = groupBy(fills, fill => fill.date.slice(0, 7))

  return Object.entries(byMonth).map(([month, trades]) => {
    const [year, monthNumber] = month.split('-')
    const label = `${year}년 ${Number(monthNumber)}월`
    return (
      <div key={month} className={styles.month}>
        <LabeledDivider label={label} />
        <ul aria-label={label}>
          <Separated by={<li aria-hidden="true"><Divider decorative /></li>}>
            {trades.map(fill => <TradeItem key={fill.date + fill.side} fill={fill} unit={moneyUnit(currency)} />)}
          </Separated>
        </ul>
      </div>
    )
  })
}

function TradeItem({ fill, unit }: { fill: Fill; unit: Unit }) {
  const { date, side, price, quantity } = fill
  const [, month, day] = date.split('-')
  const isBuy = side === 'BUY'
  const sideLabel = isBuy ? '매수' : '매도'

  return (
    <li className={styles.item}>
      <Text size="s" weight="medium">
        <time dateTime={date}>{Number(month)}월 {Number(day)}일</time>
      </Text>
      <Text className={styles.details} size="xs">
        <span className={styles.side}>{sideLabel} </span>
        <span className={isBuy ? styles.buy : styles.sell} title={sideLabel}>
          <Numeral>{amount(quantity)}</Numeral>주
        </span>
        <span aria-hidden="true">·</span>
        <span><Money value={Number(price)} unit={unit} /></span>
      </Text>
      <Text size="xs" className={styles.caption}>거래금액</Text>
      <Text className={styles.total} size="s" weight="semibold"><Money value={new Decimal(price).times(quantity).toNumber()} unit={unit} /></Text>
    </li>
  )
}
