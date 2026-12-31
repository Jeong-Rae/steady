import { FailureNotice } from '@/backtest/FailureNotice'
import styles from '@/backtest/BacktestPage/BacktestPage.module.css'
import { useRef, useState } from 'react'
import type { EditSettings } from '@/backtest/recovery/types'
import type { Conditions } from '@/backtest/conditions'
import { InstrumentLoadError, useInstruments, type Instrument } from '@/backtest/instruments'
import { createDraft, DraftContext, initialConditions } from '@/backtest/run/draft'
import { Button } from '@/s3d/Button'
import { QueryErrorResetBoundary } from '@tanstack/react-query'
import { Delay, ErrorBoundary, Suspense } from '@suspensive/react'
import { Settings, useBacktest } from '@/backtest/run'
import { Results } from '@/backtest/BacktestPage/Results'

export function BacktestPage() {
  return (
    <QueryErrorResetBoundary>
      {({ reset: resetQuery }) => (
        <ErrorBoundary
          shouldCatch={InstrumentLoadError}
          onReset={resetQuery}
          fallback={({ reset }) => <InstrumentNotice title="종목 목록을 불러오지 못했어요." onRetry={reset} />}
        >
          <Suspense fallback={<InstrumentLoading />}>
            <InstrumentBacktest />
          </Suspense>
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  )
}

function InstrumentLoading() {
  return (
    <main aria-label="백테스트" className={`wrap ${styles.instruments}`} aria-busy="true">
      <Delay ms={150}><output>종목 목록을 불러오고 있어요.</output></Delay>
    </main>
  )
}

function InstrumentBacktest() {
  const { instruments, reload } = useInstruments()
  const first = instruments[0]
  if (!first) return <InstrumentNotice title="지금은 백테스트할 종목이 없어요." onRetry={reload} />
  return <Backtest instruments={instruments} initial={initialConditions(first)} />
}

function InstrumentNotice({ title, onRetry }: { title: string; onRetry: () => void }) {
  return (
    <main aria-label="백테스트" className={`wrap ${styles.instruments}`}>
      <FailureNotice
        title={title}
        action={<ReloadInstrumentsButton onRetry={onRetry} />}
      />
    </main>
  )
}

function ReloadInstrumentsButton({ onRetry }: { onRetry: () => void }) {
  return <Button onClick={() => onRetry()}>종목 다시 불러오기</Button>
}

function Backtest({ instruments, initial }: { instruments: Instrument[]; initial: Conditions }) {
  const [store] = useState(() => createDraft(initial, instruments[0].currency))
  const editSettings = useRef<EditSettings>(null)
  const { requestKey, run, request, isFetching, refetch } = useBacktest(initial)
  return (
    <main aria-label="백테스트" className={`wrap ${styles.backtest}`} aria-busy={isFetching}>
      <DraftContext value={store}>
        <Settings ref={editSettings} pending={isFetching} instruments={instruments} submitted={request} onRun={run} />
        <Results
          key={requestKey}
          request={request}
          instruments={instruments}
          pending={isFetching}
          onRetry={refetch}
          onEdit={command => editSettings.current?.(command)}
        />
      </DraftContext>
    </main>
  )
}
