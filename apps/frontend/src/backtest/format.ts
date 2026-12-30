import Decimal from 'decimal.js'
import type { Currency } from './result'

export const dateText = (date: string) => date.replaceAll('-', '.')
export const amount = (n: number) => n.toLocaleString('ko-KR')

type NumberOptions = { change?: boolean; round?: 0 | 1 | 2 | 3; fixed?: boolean }
export type Unit = '원' | '달러'
export type MoneyFormat = NumberOptions & { kind: 'money'; unit: Unit; wonPerDollar?: number }
type PercentageFormat = NumberOptions & { kind: 'percentage' }

export function moneyUnit(currency: Currency): Unit {
  return currency === 'USD' ? '달러' : '원'
}

export function moneyFormats(currency: Currency, wonPerDollar?: number) {
  const unit = moneyUnit(currency)
  const round = currency === 'USD' ? 2 : 0
  return {
    equity: { kind: 'money', unit, wonPerDollar },
    stockPrice: { kind: 'money', unit, wonPerDollar },
    profit: { kind: 'money', unit, wonPerDollar, change: true },
    assetRange: { kind: 'money', unit, wonPerDollar, round },
    executionPrice: { kind: 'money', unit, wonPerDollar, round },
    dailyProfit: { kind: 'money', unit, wonPerDollar, round, change: true },
  } as const satisfies Record<string, MoneyFormat>
}

export const format = {
  returnRate: { kind: 'percentage', change: true, round: 2, fixed: true },
  drawdown: { kind: 'percentage', round: 2, fixed: true },
  dayShare: { kind: 'percentage', round: 1 },
} as const satisfies Record<string, PercentageFormat>

export type MoneyOptions = NumberOptions & (
  | { unit: Unit; format?: MoneyFormat }
  | { unit?: Unit; format: MoneyFormat }
)
export type PercentageOptions = NumberOptions & { format?: PercentageFormat }
type Value = number | null | undefined

function sign(value: number, change = false) {
  return change && value > 0 ? '+' : ''
}

export function moneyParts(value: Value, options: MoneyOptions) {
  if (value == null) return null
  const { format, change = format?.change, round = format?.round ?? 3, fixed = format?.fixed } = options
  const unit = options.unit ?? format?.unit
  if (unit === '원') {
    const won = new Decimal(value).times(format?.wonPerDollar ?? 1).toDecimalPlaces(0, Decimal.ROUND_HALF_EVEN)
    const integer = won.isZero() ? 0 : won.toNumber()
    return { numeral: sign(integer, change) + amount(integer), unit }
  }
  if (format?.wonPerDollar) value = new Decimal(value).div(format.wonPerDollar).toNumber()
  const numeral = round === 3 && !fixed
    ? amount(value)
    : value.toLocaleString('ko-KR', { maximumFractionDigits: round, minimumFractionDigits: fixed ? round : 0 })
  return { numeral: sign(value, change) + numeral, unit }
}

export function moneyText(value: Value, format: MoneyFormat) {
  const parts = moneyParts(value, { format })
  return parts ? parts.numeral + parts.unit : '-'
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
