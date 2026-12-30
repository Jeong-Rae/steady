import { useState } from 'react'
import { experimental_streamedQuery as streamedQuery, hashKey, useQuery } from '@tanstack/react-query'
import type { Conditions } from '../conditions'
import type { Result } from '../result'
import { simulate, type Step } from './stream'

const backtestKey = (conditions: Conditions) => ['backtest', conditions] as const

export function useBacktest(initial: Conditions) {
  const [request, setRequest] = useState(initial)
  const queryKey = backtestKey(request)
  const { data, error, isFetching, refetch } = useQuery({
    queryKey,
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
    refetchOnWindowFocus: false,
  })

  const requestKey = hashKey(queryKey)
  function run(value: Conditions) {
    if (hashKey(backtestKey(value)) === requestKey) void refetch()
    else setRequest(value)
  }
  return { request, requestKey, run, data: data ?? undefined, error, isFetching, refetch }
}
