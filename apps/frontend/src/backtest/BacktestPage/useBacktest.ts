import { useState } from 'react'
import { experimental_streamedQuery as streamedQuery, hashKey, useQuery } from '@tanstack/react-query'
import { defaults, simulate, type Conditions, type Result, type Step } from '../model'

const backtestKey = (conditions: Conditions) => ['backtest', conditions] as const

export function useBacktest() {
  const [request, setRequest] = useState(defaults)
  const { data, error, isFetching, refetch } = useQuery({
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
    refetchOnWindowFocus: false,
  })

  const requestKey = hashKey(backtestKey(request))
  function run(value: Conditions) {
    if (hashKey(backtestKey(value)) === requestKey) void refetch()
    else setRequest(value)
  }
  return { request, requestKey, run, data: data ?? undefined, error, isFetching, refetch }
}
