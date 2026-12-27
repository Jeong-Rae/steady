import './BacktestPage.css'
import { useRef } from 'react'
import type { EditAction } from '../failure'
import { Header } from '@/app/Header'
import { Guide } from '../guide'
import { Settings } from '../configure'
import { Results } from '../results'
import { useBacktest } from './useBacktest'

export function BacktestPage() {
  const editSettings = useRef<(action: EditAction) => void>(null)
  const { requestKey, run, ...result } = useBacktest()
  return (
    <>
      <Header>
        <Guide />
      </Header>
      <main aria-label="백테스트" className="wrap backtest" aria-busy={result.isFetching}>
        <Settings ref={editSettings} pending={result.isFetching} run={run} />
        <Results key={requestKey} edit={action => editSettings.current?.(action)} {...result} />
      </main>
    </>
  )
}
