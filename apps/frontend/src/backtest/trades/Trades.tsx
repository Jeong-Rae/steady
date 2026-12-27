import { Numeral } from '~/Numeral'
import * as Tabs from '~/Tabs'
import { amount, dateText, type Fill } from '../model'
import './Trades.css'

const filters = [
  { value: 'ALL', label: '전체', subject: '체결된 거래' },
  { value: 'BUY', label: '매수', subject: '매수 거래' },
  { value: 'SELL', label: '매도', subject: '매도 거래' },
] as const

export function Trades({ fills, pending }: { fills: Fill[]; pending: boolean }) {
  return (
    <section className="panel trades">
      <div className="row">
        <h2>
          거래 내역 <small><Numeral>{fills.length}</Numeral>건</small>
        </h2>
      </div>
      <Tabs.Root defaultValue="ALL" className="trade-list">
        <Tabs.List aria-label="거래 구분">
          {filters.map(({ value, label }) => (
            <Tabs.Trigger key={value} value={value}>{label}</Tabs.Trigger>
          ))}
        </Tabs.List>
        {filters.map(filter => (
          <Tabs.Content key={filter.value} value={filter.value}>
            <TradeTable fills={fills} pending={pending} filter={filter} />
          </Tabs.Content>
        ))}
      </Tabs.Root>
    </section>
  )
}

type TradeTableProps = {
  fills: Fill[]
  pending: boolean
  filter: typeof filters[number]
}

function TradeTable({ fills, pending, filter }: TradeTableProps) {
  const rows = filter.value === 'ALL' ? fills : fills.filter(fill => fill.side === filter.value)
  if (!rows.length) {
    return <p>{pending ? '아직' : '이 기간에'} {filter.subject}가 없어요.</p>
  }

  return (
    <table aria-label="거래 내역">
      <thead>
        <tr>
          <th>체결일</th>
          <th>구분</th>
          <th>체결가</th>
          <th>수량</th>
          <th>거래 금액</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ date, side, price, quantity }) => (
          <tr key={date + side}>
            <td><Numeral>{dateText(date)}</Numeral></td>
            <td className={side === 'BUY' ? 'buy' : 'sell'}>{side === 'BUY' ? '매수' : '매도'}</td>
            <td><Numeral>{amount(price)}</Numeral>원</td>
            <td><Numeral>{amount(quantity)}</Numeral>주</td>
            <td><Numeral>{amount(price * quantity)}</Numeral>원</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
