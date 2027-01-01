import Decimal from 'decimal.js'
import { isCalendarDate } from '@/s3d/DatePicker'
import { createContext, use } from 'react'
import { createStore } from 'zustand'
import type { InvestmentConditions, Draft } from '@/backtest/conditions'
import { dateText } from '@/backtest/format'
import type { Instrument, TradingDates } from '@/backtest/instruments'
import type { Currency } from '@/backtest/result'

function defaultInitialCash(currency: Currency) {
  return currency === 'USD' ? 10_000 : 10_000_000
}

export function initialConditions(instrument: Instrument): InvestmentConditions {
  const { symbol, currency, firstDate, lastDate } = instrument
  const initialCash = defaultInitialCash(currency)
  const start = '2025-01-01'
  const end = '2025-12-31'

  if (start <= firstDate || end > lastDate) {
    return { symbol, initialCash, start: firstDate, end: lastDate, strategy: 'BUY_AND_HOLD' }
  }
  return { symbol, initialCash, start, end, strategy: 'SMA_CROSSOVER', shortPeriod: 5, longPeriod: 20 }
}

export const defaultRate = '1000'

export function createDraft(initial: InvestmentConditions, currency: Currency) {
  const { recurringContribution } = initial
  return createStore<Draft>(() => ({
    ...initial, currency, cashCurrency: currency, rate: defaultRate,
    recurringContribution: recurringContribution && { ...recurringContribution, currency },
  }))
}

export const DraftContext = createContext<ReturnType<typeof createDraft> | null>(null)

export function useDraftStore() {
  const store = use(DraftContext)
  if (!store) throw new Error('과거 투자 결과 화면 안에서만 입력 조건을 사용할 수 있습니다.')
  return store
}

export const maxInitialCash = { KRW: 100_000_000, USD: 100_000 }

export function cashIn({ initialCash, cashCurrency, rate }: Draft, currency: Currency) {
  return convertCash(initialCash, cashCurrency, currency, rate)
}

export function contributionIn({ recurringContribution, rate }: Draft, currency: Currency) {
  if (!recurringContribution) return 0
  return convertCash(recurringContribution.amount, recurringContribution.currency, currency, rate)
}

function convertCash(value: number, cashCurrency: Currency, currency: Currency, rate: string) {
  if (currency === cashCurrency) return value
  if (!(Number(rate) > 0)) return NaN
  const cash = new Decimal(value)
  return (currency === 'USD' ? cash.div(rate) : cash.times(rate)).round().toNumber()
}

export function inDateRange(date: string, { firstDate, lastDate }: TradingDates) {
  return isCalendarDate(date) && date >= firstDate && date <= lastDate
}

export function draftForInstrument(draft: Draft, current: Instrument | undefined, next: Instrument) {
  return {
    symbol: next.symbol,
    start: inDateRange(draft.start, next) ? draft.start : next.firstDate,
    end: inDateRange(draft.end, next) ? draft.end : next.lastDate,
    ...(current?.currency !== next.currency && {
      currency: next.currency,
      cashCurrency: next.currency,
      rate: Number(draft.rate) > 0 ? draft.rate : defaultRate,
      initialCash: draft.recurringContribution && !draft.initialCash ? 0 : defaultInitialCash(next.currency),
      recurringContribution: draft.recurringContribution && {
        ...draft.recurringContribution, currency: next.currency, amount: 0,
      },
    }),
  }
}

export function dateRangeError({ start, end }: Pick<Draft, 'start' | 'end'>, range: TradingDates) {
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
  const invalidStart = !inDateRange(start, range)
  const invalidEnd = !inDateRange(end, range)
  if (invalidStart || invalidEnd) {
    return {
      start: invalidStart,
      end: invalidEnd,
      message: `${dateText(range.firstDate)}부터 ${dateText(range.lastDate)}까지 선택할 수 있어요.`,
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

export function validCash(value: number, currency: Currency) {
  return value >= 1 && value <= maxInitialCash[currency]
}

export function requestConditions(draft: Draft, range: Instrument | undefined): InvestmentConditions | undefined {
  if (!range || dateRangeError(draft, range)) return
  const { strategy, shortPeriod, longPeriod, symbol, start, end, currency } = draft
  const displayed = cashIn(draft, currency)
  const initialCash = cashIn(draft, range.currency)
  const plan = draft.recurringContribution
  const skipInitial = plan && draft.initialCash === 0
  if (!skipInitial && (!validCash(displayed, currency) || !validCash(initialCash, range.currency))) return
  const amount = contributionIn(draft, range.currency)
  if (plan && (!validCash(contributionIn(draft, currency), currency) || !validCash(amount, range.currency))) return
  const common = {
    symbol, start, end, initialCash,
    ...(plan && { recurringContribution: { frequency: plan.frequency, amount } }),
  }
  if (strategy === 'BUY_AND_HOLD') return { ...common, strategy }
  if (shortPeriod == null || longPeriod == null || movingAveragePeriodError(draft)) return
  return { ...common, strategy, shortPeriod, longPeriod }
}
