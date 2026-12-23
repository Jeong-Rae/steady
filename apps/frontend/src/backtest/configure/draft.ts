import { createContext, use } from 'react'
import { createStore } from 'zustand'
import { omit } from 'es-toolkit'
import { defaults, type Conditions } from '../model'

export function createDraft() {
  return createStore<Conditions>(() => defaults)
}

export const DraftContext = createContext<ReturnType<typeof createDraft> | null>(null)

export function useDraftStore() {
  const store = use(DraftContext)
  if (!store) throw new Error('설정 폼 안에서만 입력 조건을 사용할 수 있습니다.')
  return store
}

export const maxInitialCash = 100_000_000

type StrategyDraft = Pick<Conditions, 'strategy' | 'shortPeriod' | 'longPeriod'>

export function invalidPeriods({ strategy, shortPeriod, longPeriod }: StrategyDraft) {
  return strategy === 'SMA_CROSSOVER' && !!shortPeriod && !!longPeriod && shortPeriod >= longPeriod
}

export function invalidDraft(draft: Conditions) {
  const { initialCash } = draft
  return invalidPeriods(draft) || !Number.isSafeInteger(initialCash) ||
    initialCash < 1 || initialCash > maxInitialCash
}

export function requestConditions(draft: Conditions) {
  return draft.strategy === 'SMA_CROSSOVER' ? draft : omit(draft, ['shortPeriod', 'longPeriod'])
}
