import { FailureNotice } from '@/backtest/FailureNotice'
import styles from '@/backtest/InvestmentResultsPage/InvestmentResultsPage.module.css'
import { useRef, useState } from 'react'
import type { EditSettings } from '@/backtest/recovery/types'
import type { InvestmentConditions } from '@/backtest/conditions'
import { InstrumentLoadError, useInstruments, type Instrument } from '@/backtest/instruments'
import { createDraft, DraftContext, initialConditions } from '@/backtest/run/draft'
import { Button } from '@/s3d/Button'
import { QueryErrorResetBoundary } from '@tanstack/react-query'
import { Delay, ErrorBoundary, Suspense } from '@suspensive/react'
import { Settings, useInvestmentCalculation } from '@/backtest/run'
import { Results } from '@/backtest/InvestmentResultsPage/Results'

export function InvestmentResultsPage() {
  return (
    <QueryErrorResetBoundary>
      {({ reset: resetQuery }) => (
        <ErrorBoundary
          shouldCatch={InstrumentLoadError}
          onReset={resetQuery}
          fallback={({ reset }) => <InstrumentNotice title="종목 목록을 불러오지 못했어요." onRetry={reset} />}
        >
          <Suspense fallback={<InstrumentLoading />}>
            <InstrumentInvestmentResults />
          </Suspense>
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  )
}

function InstrumentLoading() {
  return (
    <main aria-label="과거 투자 결과" className={`wrap ${styles.instruments}`} aria-busy="true">
      <Delay ms={150}><output>종목 목록을 불러오고 있어요.</output></Delay>
    </main>
  )
}

function InstrumentInvestmentResults() {
  const { instruments, reload } = useInstruments()
  const first = instruments[0]
  if (!first) return <InstrumentNotice title="지금은 투자 결과를 계산할 수 있는 종목이 없어요." onRetry={reload} />
  return <InvestmentResults instruments={instruments} initial={initialConditions(first)} />
}

function InstrumentNotice({ title, onRetry }: { title: string; onRetry: () => void }) {
  return (
    <main aria-label="과거 투자 결과" className={`wrap ${styles.instruments}`}>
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

function InvestmentResults({ instruments, initial }: { instruments: Instrument[]; initial: InvestmentConditions }) {
  const [store] = useState(() => createDraft(initial, instruments[0].currency))
  const editSettings = useRef<EditSettings>(null)
  const { requestKey, calculate, request, isFetching, refetch } = useInvestmentCalculation(initial)
  return (
    <main aria-label="과거 투자 결과" className={`wrap ${styles.backtest}`} aria-busy={isFetching}>
      <DraftContext value={store}>
        <Settings ref={editSettings} pending={isFetching} instruments={instruments} submitted={request} onCalculate={calculate} />
        <Results
          requestKey={requestKey}
          onCalculate={calculate}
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
