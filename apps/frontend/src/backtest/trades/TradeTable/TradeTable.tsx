import { Money } from '../../Money'
import { Numeral } from '~/Numeral'
import { amount, dateText } from '../../format'
import type { Fill } from '../../result'
import styles from './TradeTable.module.css'

export function TradeTable({ fills }: { fills: Fill[] }) {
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
      <tbody>
        {fills.map(fill => <TradeRow key={fill.date + fill.side} fill={fill} />)}
      </tbody>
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
      <td><Money value={price} unit="원" /></td>
      <td><Money value={price * quantity} unit="원" /></td>
    </tr>
  )
}
