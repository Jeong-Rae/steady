import Decimal from 'decimal.js'
import type { Currency } from './result'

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

export function moneyFormatters(currency: Currency, wonPerDollar?: number) {
  const unit = moneyUnit(currency)
  const round = marketPriceDecimals(currency)
  return {
    initialCash: value => formatMoney(value, { unit, wonPerDollar }),
    equity: value => formatMoney(value, { unit, wonPerDollar }),
    stockPrice: value => formatMoney(value, { unit, wonPerDollar }),
    tradeTotal: value => formatMoney(value, { unit, wonPerDollar }),
    profit: value => formatMoney(value, { unit, wonPerDollar, change: true }),
    assetRange: value => formatMoney(value, { unit, wonPerDollar, round }),
    executionPrice: value => formatMoney(value, { unit, wonPerDollar, round }),
    dailyProfit: value => formatMoney(value, { unit, wonPerDollar, round, change: true }),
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

function formatMoney(value: Value, { unit, wonPerDollar, change, round = 3 }: Omit<NumberOptions, 'fixed'> & { unit: Unit; wonPerDollar?: number }): MoneyDisplay {
  if (value == null) return { numeral: '-', unit: '', text: '-' }
  if (unit === '원') {
    const won = new Decimal(value).times(wonPerDollar ?? 1).toDecimalPlaces(0, Decimal.ROUND_HALF_EVEN)
    value = won.isZero() ? 0 : won.toNumber()
  } else if (wonPerDollar) {
    value = new Decimal(value).div(wonPerDollar).toNumber()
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
