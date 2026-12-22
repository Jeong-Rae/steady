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
      <Header title="백테스트">
        <Guide />
      </Header>
      <main className="wrap backtest" aria-busy={result.isFetching}>
        <Settings pending={result.isFetching} run={run} />
        <Results key={requestKey} {...result} />
      </main>
    </>
  )
}
