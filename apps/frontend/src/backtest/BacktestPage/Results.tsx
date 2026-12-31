import { FailureNotice } from '../FailureNotice'
import styles from './Results.module.css'
import { Button } from '~/Button'
import type { BacktestFailure } from '../failure'
import { recoveryNotice } from '../recovery/registry'
import type { Choice, EditSettings } from '../recovery/types'
import { PerformanceChart, Valuation } from '../performance'
import { Trades, TradeSummary } from '../trades'
import type { Conditions } from '../conditions'
import type { Currency } from '../result'
import type { Instrument } from '../instruments'

type ResultsProps = {
  request: Conditions
  instrument: Instrument | undefined
  pending: boolean
  onRetry: () => void
  onEdit: EditSettings
  resultCurrency: Currency | undefined
}

export function Results({ request, instrument, resultCurrency, pending, onRetry, onEdit }: ResultsProps) {
  return (
    <>
      <Valuation className={styles.valuation} request={request} pending={pending} />
      <PerformanceChart
        request={request}
        instrument={instrument}
        resultCurrency={resultCurrency}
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
