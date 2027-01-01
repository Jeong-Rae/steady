import { expect, test } from 'vitest'
import { format, moneyFormatters, percentageText } from '@/backtest/format'

test('금액이 없으면 단위를 생략하고 손익이 0이면 부호 없이 표시한다', () => {
  const { profit } = moneyFormatters('KRW')
  expect(profit(undefined).text).toBe('-')
  expect(profit(null).unit).toBe('')
  expect(profit(0).text).toBe('0원')
})

test('원화 평균 체결가는 정수로 표시하고 달러 소수점은 유지한다', () => {
  const won = moneyFormatters('KRW')
  const dollar = moneyFormatters('USD')


  const average = won.executionPrice(1200.5).text
  const price = dollar.stockPrice(12.345).text


  expect(average).toBe('1,200원')
  expect(price).toBe('12.345달러')
})

test('달러 체결가는 소수 둘째 자리까지 표시한다', () => {
  const { executionPrice, stockPrice } = moneyFormatters('USD')
  expect(executionPrice(12.345)).toEqual({ numeral: '12.35', unit: '달러', text: '12.35달러' })
  expect(stockPrice(12.345).text).toBe('12.345달러')
})

test('수익률과 낙폭은 두 자리를 유지하고 거래일 비중은 소수 한 자리까지 표시한다', () => {
  expect(percentageText(undefined, { format: format.returnRate })).toBe('-')
  expect(percentageText(0.125, { format: format.returnRate })).toBe('+12.50%')
  expect(percentageText(0.00001, { format: format.returnRate })).toBe('+0.00%')
  expect(percentageText(-0, { format: format.drawdown })).toBe('0.00%')
  expect(percentageText(-0.125, { format: format.drawdown })).toBe('-12.50%')
  expect(percentageText(1 / 3, { format: format.dayShare })).toBe('33.3%')
  expect(percentageText(0.5, { format: format.dayShare })).toBe('50%')
  expect(percentageText(0.125, { format: format.returnRate, fixed: false, round: 0 })).toBe('+13%')
})

test('비율의 고정 자릿수는 반올림과 천 단위 구분을 유지한다', () => {
  for (const fixed of [true, false]) {
    expect(percentageText(0.01005, { fixed })).toBe('1.01%')
    expect(percentageText(-0.01115, { fixed })).toBe('-1.12%')
    expect(percentageText(12.34, { fixed })).toBe(fixed ? '1,234.00%' : '1,234%')
  }
})
