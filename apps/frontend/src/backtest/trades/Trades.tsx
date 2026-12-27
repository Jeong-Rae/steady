import { useToggle } from 'react-simplikit'
import { Button } from '~/Button'
import { Numeral } from '~/Numeral'
import * as Tabs from '~/Tabs'
import { Experience } from './Experience'
import type { Result } from '../model'
import { filters } from './filters'
import { TradeTable } from './TradeTable'
import './Trades.css'

export function Trades({ result, initial, pending }: { result: Result; initial: number; pending: boolean }) {
  const [expanded, toggle] = useToggle(true)
  return (
    <section className="panel trades">
      <div className="row">
        <h2>
          거래 내역 <small><Numeral>{result.fills.length}</Numeral>건</small>
        </h2>
        <Button aria-expanded={expanded} onClick={toggle}>{expanded ? '요약 접기' : '요약 펼치기'}</Button>
      </div>
      <div className="trade-scroll">
        {expanded && <Experience result={result} initial={initial} />}
        <Tabs.Root defaultValue="ALL" className="trade-list">
          <Tabs.List aria-label="거래 구분">
            {filters.map(({ value, label }) => (
              <Tabs.Trigger key={value} value={value}>{label}</Tabs.Trigger>
            ))}
          </Tabs.List>
          {filters.map(filter => (
            <Tabs.Content key={filter.value} value={filter.value}>
              <TradeTable fills={result.fills} pending={pending} filter={filter} />
            </Tabs.Content>
          ))}
        </Tabs.Root>
      </div>
    </section>
  )
}
