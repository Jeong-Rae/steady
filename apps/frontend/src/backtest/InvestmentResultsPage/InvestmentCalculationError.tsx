import { Button } from '@/s3d/Button'
import { FailureNotice } from '@/backtest/FailureNotice'
import type { InvestmentConditions } from '@/backtest/conditions'
import type { InvestmentCalculationFailure } from '@/backtest/failure'
import { recoveryNotice } from '@/backtest/recovery/registry'
import type { Choice, EditSettings } from '@/backtest/recovery/types'

type RecoveryActions = { onRetry: () => void; onEdit: EditSettings }
type InvestmentCalculationErrorProps = RecoveryActions & { request: InvestmentConditions; error: InvestmentCalculationFailure }

export function InvestmentCalculationError({ request, error, onRetry, onEdit }: InvestmentCalculationErrorProps) {
  const { title, reason, choices } = recoveryNotice(request, error)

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
        <RecoveryButton key={command.label} command={command} onRetry={onRetry} onEdit={onEdit} />
      ))}
    />
  )
}

function RecoveryButton({ command, onRetry, onEdit }: RecoveryActions & Pick<Choice, 'command'>) {
  function recover() {
    switch (command.kind) {
      case 'retry': return onRetry()
      case 'reload': return window.location.reload()
      default: return onEdit(command)
    }
  }

  return <Button variant="weak" onClick={recover}>{command.label}</Button>
}
