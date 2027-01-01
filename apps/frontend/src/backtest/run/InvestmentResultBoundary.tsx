import { ErrorBoundary, Suspense } from '@suspensive/react'
import type { ReactNode } from 'react'
import type { InvestmentConditions } from '@/backtest/conditions'
import { InvestmentCalculationFailure } from '@/backtest/failure'
import type { InvestmentResult } from '@/backtest/result'
import { useInvestmentResult } from '@/backtest/run/useInvestmentCalculation'

type ResultProps = {
  request: InvestmentConditions
  children: (result: InvestmentResult) => ReactNode
}

type InvestmentResultBoundaryProps = ResultProps & {
  pending: boolean
  placeholder?: ReactNode
  errorFallback?: (error: InvestmentCalculationFailure) => ReactNode
}

export function InvestmentResultBoundary({ pending, placeholder = null, errorFallback, ...props }: InvestmentResultBoundaryProps) {
  return (
    <ErrorBoundary
      shouldCatch={InvestmentCalculationFailure}
      resetKeys={[pending]}
      fallback={({ error }) => errorFallback ? errorFallback(error) : placeholder}
    >
      <Suspense fallback={placeholder}>
        <ResolvedResult {...props} />
      </Suspense>
    </ErrorBoundary>
  )
}

function ResolvedResult({ request, children }: ResultProps) {
  return children(useInvestmentResult(request))
}
