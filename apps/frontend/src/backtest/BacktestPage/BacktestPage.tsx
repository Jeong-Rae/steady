import styles from './BacktestPage.module.css'
import { useRef } from 'react'
import type { EditAction } from '../failure'
import { Settings, useBacktest } from '../run'
import { Results } from './Results'

export function BacktestPage() {
  const editSettings = useRef<(action: EditAction) => void>(null)
  const { requestKey, run, ...result } = useBacktest()
  return (
    <main aria-label="백테스트" className={`wrap ${styles.backtest}`} aria-busy={result.isFetching}>
      <Settings ref={editSettings} pending={result.isFetching} run={run} />
      <Results key={requestKey} edit={action => editSettings.current?.(action)} {...result} />
    </main>
  )
}
