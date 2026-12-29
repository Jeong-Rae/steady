import { isCalendarDate } from '~/DatePicker'
import { createContext, use } from 'react'
import { createStore } from 'zustand'
import { defaults, type Conditions, type Draft } from '../conditions'
import { dateText } from '../format'

export function createDraft() {
  return createStore<Draft>(() => defaults)
}

export const DraftContext = createContext<ReturnType<typeof createDraft> | null>(null)

export function useDraftStore() {
  const store = use(DraftContext)
  if (!store) throw new Error('설정 폼 안에서만 입력 조건을 사용할 수 있습니다.')
  return store
}

export const maxInitialCash = 100_000_000

export const firstDate = '2016-12-29'
export const lastDate = '2026-12-29'

export function inDateRange(date: string) {
  return isCalendarDate(date) && date >= firstDate && date <= lastDate
}

export function dateRangeError({ start, end }: Pick<Draft, 'start' | 'end'>) {
  if (!start || !end) {
    return { start: !start, end: !end, message: '시작일과 종료일을 모두 입력해 주세요.' }
  }
  const malformedStart = !isCalendarDate(start)
  const malformedEnd = !isCalendarDate(end)
  if (malformedStart || malformedEnd) {
    return {
      start: malformedStart,
      end: malformedEnd,
      message: '실제 날짜를 2025-01-01 형식으로 입력해 주세요.',
    }
  }
  const invalidStart = !inDateRange(start)
  const invalidEnd = !inDateRange(end)
  if (invalidStart || invalidEnd) {
    return {
      start: invalidStart,
      end: invalidEnd,
      message: `${dateText(firstDate)}부터 ${dateText(lastDate)}까지 선택할 수 있어요.`,
    }
  }
  if (start > end) {
    return { start: true, end: true, message: '시작일을 종료일과 같거나 더 이른 날짜로 입력해 주세요.' }
  }
}

type StrategyDraft = Pick<Draft, 'strategy' | 'shortPeriod' | 'longPeriod'>

function isValidMovingAveragePeriod(days: number | undefined): days is number {
  return days !== undefined && Number.isInteger(days) && days >= 1
}

export function movingAveragePeriodError({ strategy, shortPeriod, longPeriod }: StrategyDraft) {
  if (strategy !== 'SMA_CROSSOVER') return

  const invalidShortPeriod = !isValidMovingAveragePeriod(shortPeriod)
  const invalidLongPeriod = !isValidMovingAveragePeriod(longPeriod)
  if (invalidShortPeriod || invalidLongPeriod) {
    return {
      shortPeriod: invalidShortPeriod,
      longPeriod: invalidLongPeriod,
      message: '이동평균 기간을 1일 이상의 정수로 입력해 주세요.',
    }
  }
  if (shortPeriod >= longPeriod) {
    return {
      shortPeriod: true,
      longPeriod: true,
      message: '단기 기간을 장기 기간보다 짧게 입력해 주세요.',
    }
  }
}

export function requestConditions(draft: Draft): Conditions | undefined {
  const { strategy, shortPeriod, longPeriod, ...common } = draft
  const { initialCash } = common
  if (!Number.isSafeInteger(initialCash) || initialCash < 1 || initialCash > maxInitialCash) return
  if (dateRangeError(draft)) return
  if (strategy === 'BUY_AND_HOLD') return { ...common, strategy }
  if (shortPeriod == null || longPeriod == null || movingAveragePeriodError(draft)) return
  return { ...common, strategy, shortPeriod, longPeriod }
}
