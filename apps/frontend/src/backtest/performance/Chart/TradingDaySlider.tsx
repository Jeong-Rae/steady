import type { useMoneyFormats } from '@/backtest/displayCurrency'
import viewport from '@/backtest/performance/chart-viewport.module.css'
import { useRef, type KeyboardEvent } from 'react'
import { useRefEffect } from 'react-simplikit'
import { AreaSeries, BaselineSeries, CandlestickSeries, createChart, LineSeries, LineStyle, LineType, type AutoscaleInfoProvider, type LogicalRange } from 'lightweight-charts'
import { amount, marketPriceDecimals } from '@/backtest/format'
import type { Currency } from '@/backtest/result'
import { type chartData, tradingDayForKey, type Mode } from '@/backtest/performance/equity'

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

function axisWon(value: number) {
  const won = Math.round(value)
  if (Math.abs(won) >= 1e12 && won % 1e9 === 0) return amount(won / 1e12) + '조원'
  if (Math.abs(won) >= 1e8 && won % 1e5 === 0) return amount(won / 1e8) + '억원'
  if (Math.abs(won) >= 10000 && won % 1000 === 0) return amount(won / 10000) + '만원'
  return amount(won) + '원'
}

const includeZero: AutoscaleInfoProvider = original => {
  const info = original()
  if (info?.priceRange) {
    info.priceRange.minValue = Math.min(0, info.priceRange.minValue)
    info.priceRange.maxValue = Math.max(0, info.priceRange.maxValue)
  }
  return info
}

type TradingDaySliderProps = {
  data: ReturnType<typeof chartData>
  mode: Mode
  initialCash: number
  currency: Currency
  money: ReturnType<typeof useMoneyFormats>
  index: number
  valueText: string
  onCursorChange: (index: number) => void
}

export function TradingDaySlider({
  data, mode, initialCash, currency, money, index, valueText, onCursorChange,
}: TradingDaySliderProps) {
  const inspect = useRef<(index: number) => void>(undefined)
  const ranges = useRef<{ equity?: LogicalRange; price?: LogicalRange }>({})
  const exploring = useRef(false)
  const last = data.length - 1
  const stock = mode === 'price'

  const container = useRefEffect<HTMLDivElement>((node) => {
    const style = getComputedStyle(node)
    const color = (name: string) => style.getPropertyValue('--s3d-comp-chart-' + name).trim()
    const formatAxisValue = money.assetRange
    const precision = marketPriceDecimals(currency)
    const chart = createChart(node, {
      autoSize: true,
      layout: { colorParsers: [parseColor], textColor: color('label-fg'), fontFamily: style.fontFamily },
      grid: { vertLines: { color: color('grid-stroke') }, horzLines: { color: color('grid-stroke') } },
      rightPriceScale: { borderVisible: false, minimumWidth: 96, entireTextOnly: true },
      timeScale: { borderVisible: false, minBarSpacing: 0.1 },
      localization: { locale: 'ko-KR', priceFormatter: currency === 'KRW' && money.currency === 'KRW' ? axisWon : (value: number) => formatAxisValue(value).text },
    })
    const options = {
      priceLineVisible: false,
      lastValueVisible: false,
      priceFormat: { type: 'price' as const, precision, minMove: 10 ** -precision },
    }
    const values = data.map(({ time, value }) => ({ time, value }))
    const lineOptions = { ...options, lineWidth: 2 as const, pointMarkersVisible: data.length === 1 }
    function drawSeries() {
      switch (mode) {
        case 'price': {
          const line = chart.addSeries(LineSeries, { ...lineOptions, color: color('line-stroke') })
          line.setData(values)
          return { series: line, recolor: () => line.applyOptions({ color: color('line-stroke') }) }
        }
        case 'area': {
          const colors = () => ({ lineColor: color('line-stroke'), topColor: color('area-bg') })
          const area = chart.addSeries(AreaSeries, { ...lineOptions, ...colors(), bottomColor: 'transparent' })
          area.setData(values)
          return { series: area, recolor: () => area.applyOptions(colors()) }
        }
        case 'baseline': {
          const colors = () => ({
            topLineColor: color('up-stroke'),
            topFillColor1: color('up-area-bg'),
            bottomLineColor: color('down-stroke'),
            bottomFillColor2: color('down-area-bg'),
          })
          const baseline = chart.addSeries(BaselineSeries, {
            ...lineOptions,
            ...colors(),
            baseValue: { type: 'price', price: 0 },
            autoscaleInfoProvider: includeZero,
            topFillColor2: 'transparent',
            bottomFillColor1: 'transparent',
          })
          baseline.setData(values)
          return { series: baseline, recolor: () => baseline.applyOptions(colors()) }
        }
        case 'range':
        case 'candle': {
          const bars = chart.addSeries(CandlestickSeries, { ...options, borderVisible: false })
          function recolor() {
            const up = color('up-stroke')
            const down = color('down-stroke')
            const flat = color('flat-stroke')
            bars.setData(data.map(({ time, open, high, low, close }) => {
              const fill = close > open ? up : close < open ? down : flat
              return { time, open, high, low, close, color: fill, wickColor: fill }
            }))
          }
          recolor()
          return { series: bars, recolor }
        }
      }
    }
    const { series, recolor } = drawSeries()
    const observer = new MutationObserver(recolor)
    for (let scope: HTMLElement | null = node; scope; scope = scope.parentElement) {
      observer.observe(scope, { attributeFilter: ['data-s3d-brand', 'data-s3d-theme', 'data-market'] })
    }
    if (!stock && mode !== 'baseline' && data[last].principal !== initialCash) {
      const principal = chart.addSeries(LineSeries, {
        ...options, color: color('label-fg'), lineStyle: LineStyle.Dashed, lineWidth: 1, lineType: LineType.WithSteps,
      })
      principal.setData(data.map(({ time, principal }) => ({ time, value: principal })))
    } else if (!stock) {
      series.createPriceLine({
        price: mode === 'baseline' ? 0 : initialCash, color: color('label-fg'), lineStyle: LineStyle.Dashed,
        lineWidth: 1, axisLabelVisible: false, title: mode === 'baseline' ? '' : '시작 투자금',
      })
    }
    const metric = stock ? 'price' : 'equity'
    const range = ranges.current[metric]
    if (range) chart.timeScale().setVisibleLogicalRange(range)
    else chart.timeScale().fitContent()
    chart.subscribeCrosshairMove(({ logical, sourceEvent }) => {
      // 메뉴가 닫히면서 포인터 아래에 차트가 나타날 때는 선택한 거래일을 유지합니다.
      if (sourceEvent && exploring.current && logical != null && data[logical]) onCursorChange(logical)
    })
    inspect.current = (i) => {
      const day = data[i]
      onCursorChange(i)
      chart.setCrosshairPosition(day.value, day.time, series)
    }
    return () => {
      ranges.current[metric] = chart.timeScale().getVisibleLogicalRange() ?? undefined
      observer.disconnect()
      chart.remove()
    }
  }, [data, last, initialCash, mode, stock, currency, money, onCursorChange])

  function selectTradingDayWithKeyboard(event: KeyboardEvent<HTMLDivElement>) {
    const next = tradingDayForKey(event.key, index, last)
    if (next == null) return
    event.preventDefault()
    inspect.current?.(next)
  }

  return (
    <div
      ref={container}
      className={viewport.chart}
      onPointerMoveCapture={() => { exploring.current = true }}
      onPointerDownCapture={() => { exploring.current = true }}
      onPointerLeave={() => { exploring.current = false }}
      tabIndex={0}
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 차트의 거래일을 방향키로 선택합니다.
      role="slider"
      aria-label={stock ? '종가 추이' : '자산 변화'}
      aria-valuemin={0}
      aria-valuemax={last}
      aria-valuenow={index}
      aria-valuetext={valueText}
      onKeyDown={selectTradingDayWithKeyboard}
    />
  )
}
