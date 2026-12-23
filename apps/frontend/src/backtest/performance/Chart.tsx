import { Numeral } from '~/Numeral'
import { useMemo, useState } from 'react'
import { amount, dateText, type Point } from '../model'

function chartGeometry(series: Point[], stock: boolean, initial: number) {
  const values = series.map((p) => (stock ? p.candle.close : p.equity))
  const last = values.length - 1
  const bottom = Math.min(...values, stock ? Infinity : initial)
  const top = Math.max(...values, stock ? 0 : initial)
  const raw = (top - bottom || top * 0.15) / 4
  const scale = 10 ** Math.floor(Math.log10(raw))
  const step = Math.max(1, (Math.ceil((raw / scale) * 2) * scale) / 2)
  const min = Math.max(0, Math.floor(bottom / step) * step - (bottom === top ? step * 2 : 0))
  const ticks = Array.from(
    { length: Math.max(4, Math.ceil((top - min) / step)) + 1 },
    (_, i) => min + i * step,
  )
  const x = (i: number) => (last ? (i / last) * 100 : 50)
  const y = (n: number) => 100 - ((n - min) / (ticks.at(-1)! - min)) * 100
  const line = values.map((n, i) => x(i) + ',' + y(n)).join(' ')
  return { values, last, ticks, x, y, line }
}

export function Chart({
  series,
  metric,
  initial,
}: {
  series: Point[]
  metric: 'equity' | 'price'
  initial: number
}) {
  const stock = metric === 'price'
  const [cursor, set] = useState<number>()
  const { values, last, ticks, x, y, line } = useMemo(
    () => chartGeometry(series, stock, initial),
    [series, stock, initial],
  )
  const focus = Math.min(cursor ?? last, last)
  const tickCount = Math.min(last, 6)
  const label = stock ? '종가' : '자산'
  return (
    <div className="chart">
      {ticks.map((n) => (
        <div key={n} className="gridline" style={{ top: y(n) + '%' }}>
          <span>
            <AxisAmount value={n} />
            원
          </span>
        </div>
      ))}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="fade" x2="0" y2="1">
            <stop stopColor="currentColor" stopOpacity=".26" />
            <stop offset="1" stopColor="currentColor" stopOpacity=".015" />
          </linearGradient>
        </defs>
        {!stock ? (
          <line
            x1="0"
            x2="100"
            y1={y(initial)}
            y2={y(initial)}
            stroke="var(--muted)"
            strokeDasharray="5 5"
            vectorEffect="non-scaling-stroke"
          />
        ) : null}
        <polygon points={'0,100 ' + line + ' 100,100'} fill={last ? 'url(#fade)' : 'none'} />
        <polyline
          points={line}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {Array.from({ length: tickCount + 1 }, (_, k) => {
        const i = tickCount ? Math.round((k * last) / tickCount) : 0
        const date = dateText(series[i].candle.date)
        return (
          <span
            className="tick"
            key={k}
            style={{ left: x(i) + '%', transform: 'translateX(-' + x(i) + '%)' }}
          >
            <Numeral>{last > 140 ? date.slice(0, 7) : date.slice(5)}</Numeral>
          </span>
        )
      })}
      <div
        className="inspect"
        tabIndex={0}
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 차트 위에 포인터와 키보드로 탐색하는 영역을 겹쳐 표시합니다.
        role="slider"
        aria-label={label + ' 추이'}
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={focus}
        aria-valuetext={series[focus].candle.date + ' ' + amount(values[focus]) + '원'}
        onKeyDown={(e) => {
          if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
            e.preventDefault()
            set(
              e.key === 'Home'
                ? 0
                : e.key === 'End'
                  ? last
                  : Math.max(0, Math.min(last, focus + (e.key === 'ArrowLeft' ? -1 : 1))),
            )
          }
        }}
        onFocus={() => set((current) => current ?? last)}
        onBlur={() => set(undefined)}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') set(undefined)
        }}
        onPointerDown={(e) => {
          const box = e.currentTarget.getBoundingClientRect()
          set(Math.round(((e.clientX - box.left) / box.width) * last))
        }}
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect()
          set(Math.max(0, Math.min(last, Math.round(((e.clientX - box.left) / box.width) * last))))
        }}
      >
        <span className="dot" style={{ left: x(focus) + '%', top: y(values[focus]) + '%' }} />
        {cursor !== undefined ? (
          <>
            <div className="level" style={{ top: y(values[focus]) + '%' }} />
            <div className="cross" style={{ left: x(focus) + '%' }}>
              <div className="tip" style={x(focus) > 50 ? { right: 10 } : { left: 10 }}>
                <Numeral>{dateText(series[focus].candle.date)}</Numeral>
                <strong>
                  {label} <Numeral>{amount(values[focus])}</Numeral>원
                </strong>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  )
}

function AxisAmount({ value }: { value: number }) {
  if (value >= 1e12) return <><Numeral>{amount(value / 1e12)}</Numeral>조</>
  if (value >= 1e8) return <><Numeral>{amount(value / 1e8)}</Numeral>억</>
  if (value >= 10000 && value % 1000 === 0) return <><Numeral>{amount(value / 10000)}</Numeral>만</>
  return <Numeral>{amount(value)}</Numeral>
}
