import { ErrorBoundary, Suspense } from '@suspensive/react'
import type { ReactNode } from 'react'
import type { Conditions } from '@/backtest/conditions'
import { BacktestFailure } from '@/backtest/failure'
import type { Result } from '@/backtest/result'
import { useBacktestResult } from '@/backtest/run/useBacktest'

type ResultProps = {
  request: Conditions
  children: (result: Result) => ReactNode
}

type BacktestResultProps = ResultProps & {
  pending: boolean
  placeholder?: ReactNode
  errorFallback?: (error: BacktestFailure) => ReactNode
}

export function BacktestResult({ pending, placeholder = null, errorFallback, ...props }: BacktestResultProps) {
  return (
    <ErrorBoundary
      shouldCatch={BacktestFailure}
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
  return children(useBacktestResult(request))
}
