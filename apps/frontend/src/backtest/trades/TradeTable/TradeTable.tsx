import { groupBy } from 'es-toolkit'
import { LabeledDivider } from '~/LabeledDivider'
import { Numeral } from '~/Numeral'
import { amount, dateText } from '../../format'
import type { Fill } from '../../result'
import styles from './TradeTable.module.css'

export function TradeTable({ fills }: { fills: Fill[] }) {
  const byYear = groupBy(fills, fill => fill.date.slice(0, 4) + '년')

  return (
    <table className={styles.table} aria-label="거래 내역">
      <thead>
        <tr>
          <th>거래일</th>
          <th>체결량</th>
          <th>거래가</th>
          <th>거래금액</th>
        </tr>
      </thead>
      {Object.entries(byYear).map(([year, trades]) => (
        <tbody key={year}>
          <tr>
            <th scope="rowgroup" colSpan={4}>
              <LabeledDivider label={year} />
            </th>
          </tr>
          {trades.map(fill => <TradeRow key={fill.date + fill.side} fill={fill} />)}
        </tbody>
      ))}
    </table>
  )
}

function TradeRow({ fill }: { fill: Fill }) {
  const { date, side, price, quantity } = fill
  const label = side === 'BUY' ? '매수' : '매도'
  return (
    <tr>
      <td><Numeral>{dateText(date)}</Numeral></td>
      <td className={side === 'BUY' ? styles.buy : styles.sell} aria-label={`${label} ${amount(quantity)}주`} title={label}>
        <Numeral>{amount(quantity)}</Numeral>
      </td>
      <td><Numeral>{amount(price)}</Numeral>원</td>
      <td><Numeral>{amount(price * quantity)}</Numeral>원</td>
    </tr>
  )
}
