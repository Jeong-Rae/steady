import { Numeral } from '~/Numeral'
import { amount, dateText } from '../../format'
import type { Fill } from '../../result'
import type { TradeFilter } from '../filters'
import './TradeTable.css'

type TradeTableProps = {
  fills: Fill[]
  pending: boolean
  filter: TradeFilter
}

export function TradeTable({ fills, pending, filter }: TradeTableProps) {
  const rows = filter.value === 'ALL' ? fills : fills.filter(fill => fill.side === filter.value)
  if (!rows.length) {
    return <p>{pending ? '아직' : '이 기간에'} {filter.subject}가 없어요.</p>
  }

  return (
    <table aria-label="거래 내역">
      <thead>
        <tr>
          <th>거래일</th>
          <th>체결량</th>
          <th>거래가</th>
          <th>거래금액</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ date, side, price, quantity }) => (
          <tr key={date + side}>
            <td><Numeral>{dateText(date)}</Numeral></td>
            <td
              className={side === 'BUY' ? 'buy' : 'sell'}
              aria-label={`${side === 'BUY' ? '매수' : '매도'} ${amount(quantity)}주`}
              title={side === 'BUY' ? '매수' : '매도'}
            >
              <Numeral>{amount(quantity)}</Numeral>
            </td>
            <td><Numeral>{amount(price)}</Numeral>원</td>
            <td><Numeral>{amount(price * quantity)}</Numeral>원</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
