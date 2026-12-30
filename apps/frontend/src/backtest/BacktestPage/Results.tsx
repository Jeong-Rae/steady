import { FailureNotice } from '../FailureNotice'
import styles from './Results.module.css'
import { Button } from '~/Button'
import { BacktestFailure, editActions, type Action, type EditSettings } from '../failure'
import { PerformanceChart, Valuation } from '../performance'
import { Trades, TradeSummary } from '../trades'
import { RetryButton } from '../run'
import type { Conditions } from '../conditions'
import type { Result } from '../result'
import type { Instrument } from '../instruments'

type ResultsProps = {
  request: Conditions
  instrument: Instrument | undefined
  pending: boolean
  onRetry: () => void
  onEdit: EditSettings
  result: Result | undefined
}

export function Results({ request, instrument, result, pending, onRetry, onEdit }: ResultsProps) {
  return (
    <>
      <PerformanceChart
        request={request}
        instrument={instrument}
        result={result}
        pending={pending}
        errorFallback={error => <BacktestError error={error} onRetry={onRetry} onEdit={onEdit} />}
      />
      <Trades pending={pending} result={result} />
      <TradeSummary className={styles['trade-summary']} result={result} initialCash={request.initialCash} />
      <Valuation className={styles.valuation} pending={pending} initialCash={request.initialCash} result={result} />
    </>
  )
}

function BacktestError({ error, onRetry, onEdit }: Pick<ResultsProps, 'onRetry' | 'onEdit'> & { error: Error }) {
  const failure = error instanceof BacktestFailure ? error : undefined

  return (
    <FailureNotice
      title="백테스트 결과를 불러오지 못했어요."
      description={error instanceof TypeError ? '서버 연결을 확인해 주세요.' : error.message}
      action={
        <FailureActionButton
          action={failure?.action ?? 'RETRY'}
          onRetry={onRetry}
          onEdit={action => onEdit(action, failure?.earliestStart)}
        />
      }
    />
  )
}

function FailureActionButton({ action, onRetry, onEdit }: Pick<ResultsProps, 'onRetry' | 'onEdit'> & { action: Action }) {
  switch (action) {
    case 'RETRY':
      return <RetryButton onRetry={onRetry} />
    case 'RELOAD':
      return <Button variant="weak" onClick={() => window.location.reload()}>새로고침</Button>
    default:
      return <Button variant="weak" onClick={() => onEdit(action)}>{editActions[action]}</Button>
  }
}
