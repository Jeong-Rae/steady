import './Results.css'
import { Button } from '~/Button'
import { BacktestFailure, editActions, type EditAction } from '../failure'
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
  if (error) {
    const action = error instanceof BacktestFailure ? error.action : 'RETRY'

    return (
      <div className="panel message" role="alert">
        {error instanceof TypeError ? '서버 연결을 확인해 주세요.' : error.message}
        {action === 'RETRY' ? (
          <RetryButton retry={refetch} />
        ) : action === 'RELOAD' ? (
          <Button appearance="soft" onClick={() => window.location.reload()}>새로고침</Button>
        ) : (
          <Button appearance="soft" onClick={() => edit(action)}>{editActions[action]}</Button>
        )}
      </div>
    )
  }
  if (!data) {
    return (
      <Delay ms={150}>
        <output className="panel message">백테스트 결과를 계산하고 있어요.</output>
      </Delay>
    )
  }
  return (
    <>
      <PerformanceChart request={request} result={data} />
      <Trades pending={isFetching} fills={data.fills} />
      <TradeSummary result={data} initial={request.initialCash} />
      <Valuation pending={isFetching} request={request} result={data} />
    </>
  )
}
