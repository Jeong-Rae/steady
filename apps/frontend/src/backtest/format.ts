import Decimal from 'decimal.js'
import type { Currency } from '@/backtest/result'

export const dateText = (date: string) => date.replaceAll('-', '.')
export const amount = (n: number) => n.toLocaleString('ko-KR')

type NumberOptions = { change?: boolean; round?: 0 | 1 | 2 | 3; fixed?: boolean }
export type Unit = '원' | '달러'
type PercentageFormat = NumberOptions & { kind: 'percentage' }

export function moneyUnit(currency: Currency): Unit {
  return currency === 'USD' ? '달러' : '원'
}

export function marketPriceDecimals(currency: Currency) {
  return currency === 'USD' ? 2 : 0
}

export function moneyFormatters(currency: Currency) {
  const unit = moneyUnit(currency)
  const round = marketPriceDecimals(currency)
  return {
    equity: value => formatMoney(value, { unit }),
    stockPrice: value => formatMoney(value, { unit }),
    tradeTotal: value => formatMoney(value, { unit }),
    profit: value => formatMoney(value, { unit, change: true }),
    assetRange: value => formatMoney(value, { unit, round }),
    executionPrice: value => formatMoney(value, { unit, round }),
    dailyProfit: value => formatMoney(value, { unit, round, change: true }),
  } satisfies Record<string, MoneyFormatter>
}

export const format = {
  returnRate: { kind: 'percentage', change: true, round: 2, fixed: true },
  drawdown: { kind: 'percentage', round: 2, fixed: true },
  dayShare: { kind: 'percentage', round: 1 },
} as const satisfies Record<string, PercentageFormat>

export type PercentageOptions = NumberOptions & { format?: PercentageFormat }
type Value = number | null | undefined

function sign(value: number, change = false) {
  return change && value > 0 ? '+' : ''
}

export type MoneyDisplay = { numeral: string; unit: Unit | ''; text: string }
export type MoneyFormatter = (value: Value) => MoneyDisplay

function formatMoney(value: Value, { unit, change, round = 3 }: Omit<NumberOptions, 'fixed'> & { unit: Unit }): MoneyDisplay {
  if (value == null) return { numeral: '-', unit: '', text: '-' }
  if (unit === '원') {
    const won = new Decimal(value).toDecimalPlaces(0, Decimal.ROUND_HALF_EVEN)
    value = won.isZero() ? 0 : won.toNumber()
  }
  const digits = round === 3 ? amount(value) : value.toLocaleString('ko-KR', { maximumFractionDigits: round })
  const numeral = sign(value, change) + digits
  return { numeral, unit, text: numeral + unit }
}

export function percentageText(ratio: Value, options: PercentageOptions) {
  return percentageNumeral(ratio, options) ?? '-'
}

export function percentageNumeral(ratio: Value, options: PercentageOptions) {
  if (ratio == null) return null
  const { format, change = format?.change, round = format?.round ?? 2, fixed = format?.fixed } = options
  const numeral = (ratio === 0 ? 0 : ratio).toLocaleString('ko-KR', {
    style: 'percent',
    maximumFractionDigits: round,
    minimumFractionDigits: fixed ? round : 0,
  })
  return sign(ratio, change) + numeral
}
