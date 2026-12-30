import { FailureNotice } from '../FailureNotice'
import styles from './BacktestPage.module.css'
import { useRef } from 'react'
import type { EditSettings } from '../failure'
import type { Conditions } from '../conditions'
import { useInstruments, type Instrument } from '../instruments'
import { initialConditions } from '../run/draft'
import { Button } from '~/Button'
import { Delay } from '@suspensive/react'
import { Settings, useBacktest } from '../run'
import { Results } from './Results'

export function BacktestPage() {
  const { data: instruments, isPending, refetch } = useInstruments()
  const first = instruments?.[0]
  if (!instruments || !first) {
    return (
      <main aria-label="백테스트" className={`wrap ${styles.instruments}`} aria-busy={isPending}>
        {isPending ? (
          <Delay ms={150}><output>백테스트 종목을 불러오고 있어요.</output></Delay>
        ) : (
          <InstrumentNotice empty={!!instruments} onRetry={refetch} />
        )}
      </main>
    )
  }
  return <Backtest instruments={instruments} initial={initialConditions(first)} />
}

function InstrumentNotice({ empty, onRetry }: { empty: boolean; onRetry: () => void }) {
  return (
    <FailureNotice
      title={empty ? '백테스트할 종목이 없어요.' : '백테스트 종목을 불러오지 못했어요.'}
      action={<Button onClick={() => onRetry()}>종목 다시 불러오기</Button>}
    />
  )
}

function Backtest({ instruments, initial }: { instruments: Instrument[]; initial: Conditions }) {
  const editSettings = useRef<EditSettings>(null)
  const { requestKey, run, request, data, isFetching, error, refetch } = useBacktest(initial)
  const outcome = error ? { error, result: undefined } : { error: null, result: data }
  return (
    <main aria-label="백테스트" className={`wrap ${styles.backtest}`} aria-busy={isFetching}>
      <Settings ref={editSettings} pending={isFetching} instruments={instruments} initial={initial} submitted={request} onRun={run} />
      <Results
        key={requestKey}
        request={request}
        instrument={instruments.find(item => item.symbol === request.symbol)}
        {...outcome}
        pending={isFetching}
        onRetry={refetch}
        onEdit={(action, start) => editSettings.current?.(action, start)}
      />
    </main>
  )
}
