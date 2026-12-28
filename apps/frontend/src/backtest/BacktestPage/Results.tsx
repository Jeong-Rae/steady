import styles from './Results.module.css'
import { Button } from '~/Button'
import { BacktestFailure, editActions, type Action, type EditAction } from '../failure'
import { Delay } from '@suspensive/react'
import { PerformanceChart, Valuation } from '../performance'
import { Trades, TradeSummary } from '../trades'
import { RetryButton } from '../run'
import type { Conditions } from '../conditions'
import type { Result } from '../result'

type ResultsProps = {
  request: Conditions
  isFetching: boolean
  data: Result | undefined
  error: Error | null
  refetch: () => void
  edit: (action: EditAction) => void
}

export function Results({ request, data, isFetching, error, refetch, edit }: ResultsProps) {
  const result = error ? undefined : data
  return (
    <>
      <PerformanceChart request={request} result={result}>
        <ResultMessage error={error} refetch={refetch} edit={edit} />
      </PerformanceChart>
      <Trades pending={isFetching} fills={result?.fills} />
      <TradeSummary className={styles['trade-summary']} result={result} initial={request.initialCash} />
      <Valuation className={styles.valuation} pending={isFetching} request={request} result={result} />
    </>
  )
}

function ResultMessage({ error, refetch, edit }: Pick<ResultsProps, 'error' | 'refetch' | 'edit'>) {
  if (error) {
    const action = error instanceof BacktestFailure ? error.action : 'RETRY'

    return (
      <div className={styles.message} role="alert">
        {error instanceof TypeError ? '서버 연결을 확인해 주세요.' : error.message}
        <FailureActionButton action={action} refetch={refetch} edit={edit} />
      </div>
    )
  }
  return (
    <Delay ms={150}>
      <output className={styles.message}>백테스트 결과를 계산하고 있어요.</output>
    </Delay>
  )
}

function FailureActionButton({ action, refetch, edit }: Pick<ResultsProps, 'refetch' | 'edit'> & { action: Action }) {
  switch (action) {
    case 'RETRY':
      return <RetryButton retry={refetch} />
    case 'RELOAD':
      return <Button variant="weak" onClick={() => window.location.reload()}>새로고침</Button>
    default:
      return <Button variant="weak" onClick={() => edit(action)}>{editActions[action]}</Button>
  }
}
