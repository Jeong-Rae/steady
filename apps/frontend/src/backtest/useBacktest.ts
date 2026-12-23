import { useState } from 'react'
import { hashKey, useQuery } from '@tanstack/react-query'
import { defaults, simulate, type Conditions } from './model'

const backtestKey = (conditions: Conditions) => ['backtest', conditions] as const

export function useBacktest() {
  const [request, setRequest] = useState(defaults)
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: backtestKey(request),
    queryFn: ({ signal }) => simulate(request, signal),
    retry: false,
    refetchOnWindowFocus: false,
  })

  const requestKey = hashKey(backtestKey(request))
  function run(value: Conditions) {
    if (hashKey(backtestKey(value)) === requestKey) void refetch()
    else setRequest(value)
  }
  return { request, requestKey, run, data, error, isFetching, refetch }
}
