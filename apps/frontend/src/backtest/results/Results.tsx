import './Results.css'
import { Delay } from '@suspensive/react'
import { PerformanceChart, Valuation } from '../performance'
import { Trades } from '../trades'
import { RetryButton } from './RetryButton'
import type { Conditions, Result } from '../model'

type ResultsProps = {
  request: Conditions
  isFetching: boolean
  data: Result | undefined
  error: Error | null
  refetch: () => void
}

export function Results({ request, data, isFetching, error, refetch }: ResultsProps) {
  if (error) {
    return (
      <div className="panel message" role="alert">
        {error instanceof TypeError ? '서버 연결을 확인해 주세요.' : error.message}
        <RetryButton retry={refetch} />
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
      <div className="results">
        <Trades pending={isFetching} fills={data.fills} />
        <Valuation pending={isFetching} request={request} result={data} />
      </div>
    </>
  )
}
