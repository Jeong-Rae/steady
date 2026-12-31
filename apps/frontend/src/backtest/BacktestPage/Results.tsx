import { useMemo, useState } from 'react'
import { CurrencyFields } from './CurrencyFields'
import { DisplayCurrency } from '../displayCurrency'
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
  const source = resultCurrency ?? instrument?.currency
  const [selected, select] = useState<Currency>()
  const [rate, setRate] = useState('')
  const currency = selected ?? source
  const converting = currency !== source
  const wonPerDollar = Number(rate)
  const display = useMemo(() => {
    if (!converting || !currency || !Number.isFinite(wonPerDollar) || wonPerDollar <= 0) return null
    return { currency, wonPerDollar }
  }, [converting, currency, wonPerDollar])

  return (
    <DisplayCurrency value={display}>
      <PerformanceChart
        currencyControls={currency && (
          <CurrencyFields
            currency={currency}
            onSelect={select}
            converting={converting}
            validRate={display !== null}
            rate={rate}
            onRateChange={setRate}
          />
        )}
        request={request}
        instrument={instrument}
        resultCurrency={resultCurrency}
        pending={pending}
        errorFallback={error => <BacktestError request={request} error={error} onRetry={onRetry} onEdit={onEdit} />}
      />
      <Trades request={request} pending={pending} />
      <TradeSummary className={styles['trade-summary']} request={request} pending={pending} />
      <Valuation className={styles.valuation} request={request} pending={pending} />
    </DisplayCurrency>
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
