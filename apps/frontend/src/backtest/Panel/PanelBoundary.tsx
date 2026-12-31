import { ErrorBoundary } from '@suspensive/react'
import type { ReactNode } from 'react'
import { Button } from '@/s3d/Button'
import { FailureNotice } from '@/backtest/FailureNotice'

export function PanelBoundary({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary
      fallback={({ reset }) => (
        <FailureNotice
          title="이 영역을 표시할 수 없어요."
          action={<Button variant="weak" onClick={reset}>다시 표시</Button>}
        />
      )}
    >
      {children}
    </ErrorBoundary>
  )
}
