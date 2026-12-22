import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { defaults, simulate, type Conditions } from './model'

export function useBacktest() {
  const [request, setRequest] = useState(defaults)
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ['backtest', request],
    queryFn: ({ signal }) => simulate(request, signal),
    retry: false,
    refetchOnWindowFocus: false,
  })

  const requestKey = JSON.stringify(request)
  function run(value: Conditions) {
    if (JSON.stringify(value) === requestKey) void refetch()
    else setRequest(value)
  }
  return { request, requestKey, run, data, error, isFetching, refetch }
}
