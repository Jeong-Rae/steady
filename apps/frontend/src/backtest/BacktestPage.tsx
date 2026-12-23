import './BacktestPage.css'
import { Header } from '@/app/Header'
import { Guide } from './guide/Guide'
import { Settings } from './configure'
import { Results } from './results'
import { useBacktest } from './useBacktest'

export function BacktestPage() {
  const { requestKey, run, ...result } = useBacktest()
  return (
    <>
      <Header>
        <Guide />
      </Header>
      <main aria-label="백테스트" className="wrap backtest" aria-busy={result.isFetching}>
        <Settings pending={result.isFetching} run={run} />
        <Results key={requestKey} {...result} />
      </main>
    </>
  )
}
