import type { Result } from '../result'

export const modes = { range: '레인지바', candle: '캔들', area: '영역', baseline: '베이스라인' } as const
export type Mode = keyof typeof modes | 'price'

export function chartData({ series, fills }: Result, initial: number, mode: Mode) {
  let shares = 0
  let nextFill = 0
  return series.map(({ candle, equity }, i) => {
    const time = candle.date
    const previous = series[i - 1]?.equity ?? initial
    const profit = equity - previous
    const value = mode === 'price' ? candle.close : equity
    if (mode === 'candle') {
      // 시가 체결 후에는 보유 수량이 일정하므로 종가와의 차이만 마감 평가액에 반영합니다.
      while (fills[nextFill]?.date === time) {
        const fill = fills[nextFill++]
        shares += fill.side === 'BUY' ? fill.quantity : -fill.quantity
      }
      const at = (price: number) => equity + shares * (price - candle.close)
      return { time, value, profit, open: at(candle.open), high: at(candle.high), low: at(candle.low), close: equity }
    }
    return {
      time, value, profit,
      open: previous,
      high: Math.max(previous, equity),
      low: Math.min(previous, equity),
      close: equity,
    }
  })
}
