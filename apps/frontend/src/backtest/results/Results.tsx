import './Results.css'
import { Delay } from '@suspensive/react'
import { Performance } from '../performance'
import { Trades } from '../trades'
import { RetryButton } from './RetryButton'
import type { Conditions, Result } from '../model'

type ResultsProps = {
  request: Conditions
  data: Result | undefined
  error: Error | null
  isFetching: boolean
  refetch: () => void
}

export function Results({ request, data, error, isFetching, refetch }: ResultsProps) {
  return (
    <div className="results" aria-busy={isFetching}>
      {error ? (
        <div className="panel message" role="alert">
          {error instanceof TypeError ? '서버 연결을 확인해 주세요.' : error.message}
          <RetryButton retry={refetch} />
        </div>
      ) : data ? (
        <>
          <Performance request={request} result={data} />
          <Trades fills={data.fills} />
        </>
      ) : (
        <Delay ms={150}>
          <output className="panel message">백테스트 결과를 계산하고 있어요.</output>
        </Delay>
      )}
    </div>
  )
}
