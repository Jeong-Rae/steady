import { useState } from 'react'
import { experimental_streamedQuery as streamedQuery, hashKey, queryOptions, useQuery, useSuspenseQuery } from '@tanstack/react-query'
import type { InvestmentConditions } from '@/backtest/conditions'
import { InvestmentCalculationFailure } from '@/backtest/failure'
import type { InvestmentResult } from '@/backtest/result'
import { requestInvestmentResult, type Step } from '@/backtest/run/stream'

const investmentResultKey = (conditions: InvestmentConditions) => ['backtest', conditions] as const

function investmentResultOptions(request: InvestmentConditions) {
  return queryOptions({
    queryKey: investmentResultKey(request),
    queryFn: streamedQuery<Step, InvestmentResult | null>({
      streamFn: ({ signal }) => requestInvestmentResult(request, signal),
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

export function useInvestmentResult(request: InvestmentConditions) {
  const { data, error } = useSuspenseQuery(investmentResultOptions(request))
  if (error) throw error
  if (!data) throw new InvestmentCalculationFailure('투자 결과가 없어요.', 'RETRY')
  return data
}

export function useInvestmentCalculation(initial: InvestmentConditions) {
  const [request, setRequest] = useState(initial)
  const options = investmentResultOptions(request)
  // 첫 거래일이 도착하면 스트림이 끝나기 전에도 각 패널이 결과를 읽을 수 있습니다.
  const { isFetching, refetch } = useQuery(options)
  const requestKey = hashKey(options.queryKey)
  function calculate(value: InvestmentConditions) {
    if (hashKey(investmentResultKey(value)) === requestKey) void refetch()
    else setRequest(value)
  }
  return { request, requestKey, calculate, isFetching, refetch }
}
