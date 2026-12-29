import styles from './BacktestPage.module.css'
import { useRef } from 'react'
import type { EditAction } from '../failure'
import { Settings, useBacktest } from '../run'
import { Results } from './Results'

export function BacktestPage() {
  const editSettings = useRef<(action: EditAction) => void>(null)
  const { requestKey, run, request, data, isFetching, error, refetch } = useBacktest()
  const outcome = error ? { error, result: undefined } : { error: null, result: data }
  return (
    <main aria-label="백테스트" className={`wrap ${styles.backtest}`} aria-busy={isFetching}>
      <Settings ref={editSettings} pending={isFetching} onRun={run} />
      <Results
        key={requestKey}
        request={request}
        {...outcome}
        pending={isFetching}
        onRetry={refetch}
        onEdit={action => editSettings.current?.(action)}
      />
    </main>
  )
}
