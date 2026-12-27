import { useMemo, useRef } from 'react'
import { useRefEffect } from 'react-simplikit'
import { clamp } from 'es-toolkit'
import { CandlestickSeries, createChart, LineSeries, LineStyle } from 'lightweight-charts'
import { amount, dateText, type Result } from '../model'
import { chartData, type Mode } from './equity'

// Lightweight Charts가 직접 읽지 못하는 디자인 토큰(OKLCH, color-mix)을 변환합니다.
function parseColor(color: string): [number, number, number, number] {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1
  const context = canvas.getContext('2d')!
  context.fillStyle = color
  context.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data
  return [r, g, b, a / 255]
}

function axisAmount(value: number) {
  const won = Math.round(value)
  if (won >= 1e12 && won % 1e9 === 0) return amount(won / 1e12) + '조원'
  if (won >= 1e8 && won % 1e5 === 0) return amount(won / 1e8) + '억원'
  if (won >= 10000 && won % 1000 === 0) return amount(won / 10000) + '만원'
  return amount(won) + '원'
}

type Props = {
  result: Result
  initial: number
  mode: Mode
  cursor: number | undefined
  setCursor: (index: number) => void
}

export default function Chart({ result, initial, mode, cursor, setCursor }: Props) {
  const inspect = useRef<(index: number) => void>(undefined)
  const data = useMemo(() => chartData(result, initial, mode), [result, initial, mode])
  const last = data.length - 1
  const index = Math.min(cursor ?? last, last)
  const day = data[index]
  const stock = mode === 'price'

  const container = useRefEffect<HTMLDivElement>((node) => {
    const style = getComputedStyle(node)
    const color = (name: string) => style.getPropertyValue('--s3d-comp-chart-' + name).trim()
    const chart = createChart(node, {
      autoSize: true,
      layout: { colorParsers: [parseColor], textColor: color('label'), fontFamily: style.fontFamily },
      grid: { vertLines: { visible: false }, horzLines: { color: color('grid') } },
      rightPriceScale: { borderVisible: false },
      timeScale: { borderVisible: false, minBarSpacing: 0.1 },
      localization: { locale: 'ko-KR', priceFormatter: axisAmount },
    })
    const options = {
      priceLineVisible: false,
      lastValueVisible: false,
      priceFormat: { type: 'price' as const, precision: 0, minMove: 1 },
    }
    function draw() {
      if (mode === 'simple' || stock) {
        const line = chart.addSeries(LineSeries, {
          ...options, color: color('line'), lineWidth: 2, pointMarkersVisible: data.length === 1,
        })
        line.setData(data.map(({ time, value }) => ({ time, value })))
        return { series: line, recolor: () => line.applyOptions({ color: color('line') }) }
      }
      const bars = chart.addSeries(CandlestickSeries, { ...options, borderVisible: false })
      function recolor() {
        const up = color('up')
        const down = color('down')
        const flat = color('flat')
        bars.setData(data.map(({ time, open, high, low, close }) => {
          const fill = close > open ? up : close < open ? down : flat
          return { time, open, high, low, close, color: fill, wickColor: fill }
        }))
      }
      recolor()
      return { series: bars, recolor }
    }
    const { series, recolor } = draw()
    const observer = new MutationObserver(recolor)
    observer.observe(document.documentElement, {
      attributeFilter: ['data-s3d-brand', 'data-s3d-theme', 'data-market'],
    })
    if (!stock) {
      series.createPriceLine({
        price: initial, color: color('label'), lineStyle: LineStyle.Dashed,
        lineWidth: 1, axisLabelVisible: false, title: '초기 투자금',
      })
    }
    chart.timeScale().fitContent()
    chart.subscribeCrosshairMove(({ logical, sourceEvent }) => {
      if (sourceEvent && logical != null && data[logical]) setCursor(logical)
    })
    inspect.current = (i) => {
      const day = data[i]
      setCursor(i)
      chart.setCrosshairPosition(day.value, day.time, series)
    }
    return () => {
      observer.disconnect()
      chart.remove()
    }
  }, [data, initial, mode, stock, setCursor])

  const profit = (day.profit > 0 ? '+' : '') + amount(day.profit) + '원'
  return (
    <>
      <div className="daily">
        <time>{dateText(day.time)}</time>
        <strong>{stock ? '종가' : '평가 자산'} {amount(day.value)}원</strong>
        {!stock && (
          <span className={day.profit > 0 ? 'up' : day.profit < 0 ? 'down' : 'flat'}>
            일일 손익 {profit}
          </span>
        )}
        {!stock && <span className="initial-line">초기 투자금</span>}
        {mode === 'ohlc' && (
          <div className="ohlc">
            <span>시작 {amount(day.open)}원</span>
            <span>최고 {amount(day.high)}원</span>
            <span>최저 {amount(day.low)}원</span>
            <span>마감 {amount(day.close)}원</span>
          </div>
        )}
      </div>
      <div
        ref={container}
        className="chart"
        tabIndex={0}
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 차트의 거래일을 방향키로 선택합니다.
        role="slider"
        aria-label={stock ? '종가 추이' : '자산 추이'}
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={index}
        aria-valuetext={day.time + ' ' + amount(day.value) + '원' + (stock ? '' : ' 일일 손익 ' + profit)}
        onKeyDown={(event) => {
          if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
          event.preventDefault()
          const next = event.key === 'Home' ? 0 : event.key === 'End' ? last
            : index + (event.key === 'ArrowLeft' ? -1 : 1)
          inspect.current?.(clamp(next, 0, last))
        }}
      />
    </>
  )
}
