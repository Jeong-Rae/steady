import type { ReactNode } from 'react'
import type { actions, Action } from '@/backtest/failure'

type Suggestion =
  | { kind: 'suggest'; field: 'start'; value: string }
  | { kind: 'suggest'; field: 'longPeriod'; value: number }

type Command = typeof actions[Action] | (Suggestion & { label: string })
export type EditSettings = (command: Extract<Command, { kind: 'edit' | 'suggest' }>) => void

export type Choice = {
  explanation: ReactNode
  command: Command
}

export type Notice = {
  title: string
  reason: string
  choices: Choice[]
}
