import { useState } from 'react'
import { experimental_streamedQuery as streamedQuery, hashKey, queryOptions, useQuery, useSuspenseQuery } from '@tanstack/react-query'
import type { Conditions } from '../conditions'
import { BacktestFailure } from '../failure'
import type { Result } from '../result'
import { simulate, type Step } from './stream'

const backtestKey = (conditions: Conditions) => ['backtest', conditions] as const

function backtestOptions(request: Conditions) {
  return queryOptions({
    queryKey: backtestKey(request),
    queryFn: streamedQuery<Step, Result | null>({
      streamFn: ({ signal }) => simulate(request, signal),
      refetchMode: 'append',
      initialValue: null,
      reducer: (previous, step) => {
        if (!previous || step.start === 0) return step
        return {
          ...step,
          series: previous.series.concat(step.series),
          fills: previous.fills.concat(step.fills),
        }
      },
    }),
    retry: false,
    retryOnMount: false,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  })
}

export function useBacktestResult(request: Conditions) {
  const { data, error } = useSuspenseQuery(backtestOptions(request))
  if (error) throw error
  if (!data) throw new BacktestFailure('백테스트 결과가 없어요.', 'RETRY')
  return data
}

export function useBacktest(initial: Conditions) {
  const [request, setRequest] = useState(initial)
  const options = backtestOptions(request)
  // 첫 거래일이 도착하면 스트림이 끝나기 전에도 각 패널이 결과를 읽을 수 있습니다.
  const { data: resultCurrency, isFetching, refetch } = useQuery({
    ...options,
    select: result => result?.currency,
  })
  const requestKey = hashKey(options.queryKey)
  function run(value: Conditions) {
    if (hashKey(backtestKey(value)) === requestKey) void refetch()
    else setRequest(value)
  }
  return { request, requestKey, run, resultCurrency, isFetching, refetch }
}
