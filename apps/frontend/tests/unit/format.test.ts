import { expect, test } from 'vitest'
import { format, moneyFormats, moneyParts, moneyText, percentageText } from '../../src/backtest/format'

test('금액이 없으면 단위를 생략하고 손익이 0이면 부호 없이 표시한다', () => {
  expect(moneyText(undefined, moneyFormats('KRW').profit)).toBe('-')
  expect(moneyText(null, moneyFormats('KRW').profit)).toBe('-')
  expect(moneyText(0, moneyFormats('KRW').profit)).toBe('0원')
})

test('평가 손익은 소수 금액을 유지하고 일일 손익 범위는 절댓값을 반올림한다', () => {
  expect(moneyText(1200.5, moneyFormats('KRW').profit)).toBe('+1,200.5원')
  expect(moneyText(1200.5, moneyFormats('KRW').dailyProfit)).toBe('+1,201원')
  expect(moneyText(-1200.5, moneyFormats('KRW').dailyProfit)).toBe('-1,201원')
})

test('개별 설정은 업무 형식보다 우선하고 단위를 바꿔도 환산하지 않는다', () => {
  expect(moneyParts(12.5, { unit: '달러', round: 2, fixed: true })).toEqual({ numeral: '12.50', unit: '달러' })
  expect(moneyParts(12.5, { format: moneyFormats('KRW').profit, change: false, round: 0, unit: '달러' }))
    .toEqual({ numeral: '13', unit: '달러' })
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

test('종목 통화로 계산한 손익을 환산한 뒤 표시 자릿수에 맞춘다', () => {
  expect(moneyText(-0.1234, moneyFormats('KRW', 1250).dailyProfit)).toBe('-154원')
  expect(moneyText(1256, moneyFormats('USD', 1250).dailyProfit)).toBe('+1달러')
})
