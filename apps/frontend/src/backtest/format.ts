export const dateText = (date: string) => date.replaceAll('-', '.')
export const amount = (n: number) => n.toLocaleString('ko-KR')

type NumberOptions = { change?: boolean; round?: 0 | 1 | 2 | 3; fixed?: boolean }
type Unit = '원' | '달러'
export type MoneyFormat = NumberOptions & { kind: 'money'; unit: Unit }
type PercentageFormat = NumberOptions & { kind: 'percentage' }

export const format = {
  equity: { kind: 'money', unit: '원' },
  stockPrice: { kind: 'money', unit: '원' },
  profit: { kind: 'money', unit: '원', change: true },
  assetRange: { kind: 'money', unit: '원', round: 0 },
  executionPrice: { kind: 'money', unit: '원', round: 0 },
  dailyProfit: { kind: 'money', unit: '원', round: 0, change: true },
  returnRate: { kind: 'percentage', change: true, round: 2, fixed: true },
  drawdown: { kind: 'percentage', round: 2, fixed: true },
  dayShare: { kind: 'percentage', round: 1 },
} as const satisfies Record<string, MoneyFormat | PercentageFormat>

type MoneyOptions = NumberOptions & (
  | { unit: Unit; format?: MoneyFormat }
  | { unit?: Unit; format: MoneyFormat }
)
type PercentageOptions = NumberOptions & { format?: PercentageFormat }
type Value = number | null | undefined
export type MoneyProps = MoneyOptions & { value: Value; unitClassName?: string }
export type PercentageProps = PercentageOptions & { ratio: Value }

function sign(value: number, change = false) {
  return change && value > 0 ? '+' : ''
}

export function moneyParts(value: Value, options: MoneyOptions) {
  if (value == null) return null
  const { format, change = format?.change, round = format?.round ?? 3, fixed = format?.fixed } = options
  const numeral = round === 3 && !fixed
    ? amount(value)
    : value.toLocaleString('ko-KR', { maximumFractionDigits: round, minimumFractionDigits: fixed ? round : 0 })
  return { numeral: sign(value, change) + numeral, unit: options.unit ?? options.format?.unit }
}

export function moneyText(value: Value, format: MoneyFormat) {
  const parts = moneyParts(value, { format })
  return parts ? parts.numeral + parts.unit : '-'
}

export function percentageText(ratio: Value, options: PercentageOptions) {
  if (ratio == null) return '-'
  const { format, change = format?.change, round = format?.round ?? 2, fixed = format?.fixed } = options
  const scale = 10 ** round
  const numeral = fixed
    ? (ratio * 100).toFixed(round)
    : amount(Math.sign(ratio) * Math.round(Math.abs(ratio) * (100 * scale)) / scale)
  return sign(ratio, change) + numeral + '%'
}
