import { FailureNotice } from '@/backtest/FailureNotice'
import styles from '@/backtest/BacktestPage/Results.module.css'
import { Button } from '@/s3d/Button'
import type { BacktestFailure } from '@/backtest/failure'
import { recoveryNotice } from '@/backtest/recovery/registry'
import type { Choice, EditSettings } from '@/backtest/recovery/types'
import { PerformanceChart, Valuation } from '@/backtest/performance'
import { Trades, TradeSummary } from '@/backtest/trades'
import type { Conditions } from '@/backtest/conditions'
import type { Instrument } from '@/backtest/instruments'

type ResultsProps = {
  request: Conditions
  instruments: Instrument[]
  pending: boolean
  onRetry: () => void
  onEdit: EditSettings
}

export function Results({ request, instruments, pending, onRetry, onEdit }: ResultsProps) {
  return (
    <>
      <Valuation className={styles.valuation} request={request} pending={pending} />
      <PerformanceChart
        request={request}
        instruments={instruments}
        pending={pending}
        errorFallback={error => <BacktestError request={request} error={error} onRetry={onRetry} onEdit={onEdit} />}
      />
      <TradeSummary className={styles['trade-summary']} request={request} pending={pending} />
      <Trades request={request} pending={pending} />
    </>
  )
}

type BacktestErrorProps = Pick<ResultsProps, 'request' | 'onRetry' | 'onEdit'> & { error: BacktestFailure }

function BacktestError({ request, error, onRetry, onEdit }: BacktestErrorProps) {
  const { title, reason, choices } = recoveryNotice(request, error)

  function execute(command: Choice['command']) {
    switch (command.kind) {
      case 'retry': return onRetry()
      case 'reload': return window.location.reload()
      default: return onEdit(command)
    }
  }

  return (
    <FailureNotice
      title={title}
      description={
        <>
          <p>{reason}</p>
          {choices.map(({ command, explanation }) => explanation && <p key={command.label}>{explanation}</p>)}
        </>
      }
      action={choices.map(({ command }) => (
        <Button key={command.label} variant="weak" onClick={() => execute(command)}>{command.label}</Button>
      ))}
    />
  )
}
