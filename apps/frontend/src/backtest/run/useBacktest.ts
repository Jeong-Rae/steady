import { useState } from 'react'
import { experimental_streamedQuery as streamedQuery, hashKey, queryOptions, useQuery, useSuspenseQuery } from '@tanstack/react-query'
import type { Conditions } from '../conditions'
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

// 첫 응답을 기다리는 동안에도 바깥의 useBacktest가 중간 결과를 구독합니다.
export function useBacktestResult(request: Conditions) {
  const { data, error } = useSuspenseQuery(backtestOptions(request))
  if (error) throw error
  if (!data) throw new Error('백테스트 결과가 없어요.')
  return data
}

export function useBacktest(initial: Conditions) {
  const [request, setRequest] = useState(initial)
  const options = backtestOptions(request)
  const { data, error, isFetching, refetch } = useQuery(options)
  const requestKey = hashKey(options.queryKey)
  function run(value: Conditions) {
    if (hashKey(backtestKey(value)) === requestKey) void refetch()
    else setRequest(value)
  }
  return { request, requestKey, run, result: error ? undefined : data ?? undefined, isFetching, refetch }
}
