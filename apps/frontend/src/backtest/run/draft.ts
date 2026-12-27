import { createContext, use } from 'react'
import { createStore } from 'zustand'
import { omit } from 'es-toolkit'
import { defaults, type Conditions } from '../conditions'
import { dateText } from '../format'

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

export const firstDate = '2021-12-20'
export const lastDate = '2026-12-17'

export function inDateRange(date: string) {
  return date.length === 10 && date >= firstDate && date <= lastDate
}

export function dateRangeError({ start, end }: Pick<Conditions, 'start' | 'end'>) {
  if (!start || !end) {
    return { start: !start, end: !end, message: '시작일과 종료일을 모두 입력해 주세요.' }
  }
  if (!inDateRange(start) || !inDateRange(end)) {
    return {
      start: !inDateRange(start),
      end: !inDateRange(end),
      message: `${dateText(firstDate)}부터 ${dateText(lastDate)}까지 선택할 수 있어요.`,
    }
  }
  if (start > end) {
    return { start: true, end: true, message: '시작일을 종료일과 같거나 더 이른 날짜로 입력해 주세요.' }
  }
}

type StrategyDraft = Pick<Conditions, 'strategy' | 'shortPeriod' | 'longPeriod'>

export function invalidPeriods({ strategy, shortPeriod, longPeriod }: StrategyDraft) {
  return strategy === 'SMA_CROSSOVER' && !!shortPeriod && !!longPeriod && shortPeriod >= longPeriod
}

export function invalidDraft(draft: Conditions) {
  const { initialCash } = draft
  return !!dateRangeError(draft) || invalidPeriods(draft) || !Number.isSafeInteger(initialCash) ||
    initialCash < 1 || initialCash > maxInitialCash
}

export function requestConditions(draft: Conditions) {
  return draft.strategy === 'SMA_CROSSOVER' ? draft : omit(draft, ['shortPeriod', 'longPeriod'])
}
