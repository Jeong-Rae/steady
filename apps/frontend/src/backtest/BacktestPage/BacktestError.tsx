import { Button } from '@/s3d/Button'
import { FailureNotice } from '@/backtest/FailureNotice'
import type { Conditions } from '@/backtest/conditions'
import type { BacktestFailure } from '@/backtest/failure'
import { recoveryNotice } from '@/backtest/recovery/registry'
import type { Choice, EditSettings } from '@/backtest/recovery/types'

type RecoveryActions = { onRetry: () => void; onEdit: EditSettings }
type BacktestErrorProps = RecoveryActions & { request: Conditions; error: BacktestFailure }

export function BacktestError({ request, error, onRetry, onEdit }: BacktestErrorProps) {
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
  function execute() {
    switch (command.kind) {
      case 'retry': return onRetry()
      case 'reload': return window.location.reload()
      default: return onEdit(command)
    }
  }

  return <Button variant="weak" onClick={execute}>{command.label}</Button>
}
