import viewport from '../chart-viewport.module.css'
import styles from './Chart.module.css'
import { useMemo, useRef, type KeyboardEvent } from 'react'
import { useRefEffect } from 'react-simplikit'
import { clamp } from 'es-toolkit'
import { AreaSeries, BaselineSeries, CandlestickSeries, createChart, LineSeries, LineStyle } from 'lightweight-charts'
import { Money } from '../../Money'
import { Text } from '~/Text'
import { amount, dateText, format, moneyText } from '../../format'
import type { Result } from '../../result'
import { chartData, type Mode } from '../equity'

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
  initialCash: number
  mode: Mode
  cursor: number | undefined
  onCursorChange: (index: number) => void
}

export default function Chart({ result, initialCash, mode, cursor, onCursorChange }: Props) {
  const inspect = useRef<(index: number) => void>(undefined)
  const exploring = useRef(false)
  const data = useMemo(() => chartData(result, initialCash, mode), [result, initialCash, mode])
  const last = data.length - 1
  const index = Math.min(cursor ?? last, last)
  const day = data[index]
  const stock = mode === 'price'

  const container = useRefEffect<HTMLDivElement>((node) => {
    const style = getComputedStyle(node)
    const color = (name: string) => style.getPropertyValue('--s3d-comp-chart-' + name).trim()
    const chart = createChart(node, {
      autoSize: true,
      layout: { colorParsers: [parseColor], textColor: color('label-fg'), fontFamily: style.fontFamily },
      grid: { vertLines: { visible: false }, horzLines: { color: color('grid-stroke') } },
      rightPriceScale: { borderVisible: false },
      timeScale: { borderVisible: false, minBarSpacing: 0.1 },
      localization: { locale: 'ko-KR', priceFormatter: axisAmount },
    })
    const options = {
      priceLineVisible: false,
      lastValueVisible: false,
      priceFormat: { type: 'price' as const, precision: 0, minMove: 1 },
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
            baseValue: { type: 'price', price: initialCash },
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
    if (!stock) {
      series.createPriceLine({
        price: initialCash, color: color('label-fg'), lineStyle: LineStyle.Dashed,
        lineWidth: 1, axisLabelVisible: false, title: '초기 투자금',
      })
    }
    chart.timeScale().fitContent()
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
      observer.disconnect()
      chart.remove()
    }
  }, [data, initialCash, mode, stock, onCursorChange])

  function selectTradingDayWithKeyboard(event: KeyboardEvent<HTMLDivElement>) {
    let next: number
    switch (event.key) {
      case 'Home':
        next = 0
        break
      case 'End':
        next = last
        break
      case 'ArrowLeft':
        next = index - 1
        break
      case 'ArrowRight':
        next = index + 1
        break
      default:
        return
    }
    event.preventDefault()
    inspect.current?.(clamp(next, 0, last))
  }

  const valueFormat = stock ? format.stockPrice : format.equity
  const profit = moneyText(day.profit, format.profit)
  return (
    <>
      <div className={styles.daily}>
        <time>{dateText(day.time)}</time>
        <Text weight="semibold">
          {stock ? '종가' : '평가 자산'} <Money value={day.value} format={valueFormat} />
        </Text>
        {!stock && (
          <span className={day.profit > 0 ? 'up' : day.profit < 0 ? 'down' : 'flat'}>
            일일 손익 {profit}
          </span>
        )}
        {!stock && <span className={styles['initial-line']}>초기 투자금</span>}
        {mode === 'candle' && (
          <div className={styles.ohlc}>
            <span>시작 {moneyText(day.open, format.stockPrice)}</span>
            <span>최고 {moneyText(day.high, format.stockPrice)}</span>
            <span>최저 {moneyText(day.low, format.stockPrice)}</span>
            <span>마감 {moneyText(day.close, format.stockPrice)}</span>
          </div>
        )}
      </div>
      <div
        ref={container}
        className={viewport.chart}
        onPointerMoveCapture={() => { exploring.current = true }}
        onPointerDownCapture={() => { exploring.current = true }}
        onPointerLeave={() => { exploring.current = false }}
        tabIndex={0}
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 차트의 거래일을 방향키로 선택합니다.
        role="slider"
        aria-label={stock ? '종가 추이' : '자산 추이'}
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={index}
        aria-valuetext={day.time + ' ' + moneyText(day.value, valueFormat) + (stock ? '' : ' 일일 손익 ' + profit)}
        onKeyDown={selectTradingDayWithKeyboard}
      />
    </>
  )
}
