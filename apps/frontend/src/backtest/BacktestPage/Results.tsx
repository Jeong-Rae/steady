import { dateText } from '../format'
import { FailureNotice } from '../FailureNotice'
import styles from './Results.module.css'
import { Button } from '~/Button'
import { BacktestFailure, editActions, type Action, type EditSettings, type Warmup } from '../failure'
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
  const guidance = failure?.guidance
  const warmup = typeof guidance === 'object' ? guidance : undefined
  const message = error instanceof TypeError ? '인터넷 연결을 확인한 뒤 다시 시도해 주세요.' : error.message

  return (
    <FailureNotice
      title={warmup ? '이동평균을 계산할 수 없어요.' : '백테스트를 완료하지 못했어요.'}
      description={warmup ? <WarmupGuide {...warmup} /> : (
        <>
          <p>{message}</p>
          {typeof guidance === 'string' && <p>{guidance}</p>}
        </>
      )}
      action={
        <FailureActionButton
          action={failure?.action ?? 'RETRY'}
          onRetry={onRetry}
          onEdit={action => onEdit(action, warmup?.earliestStart)}
        />
      }
    />
  )
}

function WarmupGuide({ requiredDays, availableDays, earliestStart, canShorten }: Warmup) {
  return (
    <>
      <p>시작일 전 일봉은 {availableDays}개예요. 최소 {requiredDays}개가 필요해요.</p>
      {earliestStart && <p>{requiredDays}일 이동평균을 유지하면 <strong>{dateText(earliestStart)}</strong>부터 시작할 수 있어요.</p>}
      {canShorten && <p>시작일을 그대로 두려면 장기&nbsp;이동평균을 <strong>{availableDays}일&nbsp;이하</strong>로 줄여 주세요.</p>}
      {!earliestStart && !canShorten && <p><strong>시작일과 종료일</strong>을 더 늦은 날짜로 변경해 주세요.</p>}
    </>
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
