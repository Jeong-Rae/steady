import { test } from './investor'

test('거래 구분을 바꾸면 해당 체결과 거래 금액만 표시한다', async ({ investor }) => {
  await investor.hasResult()

  await investor.canFilterTrades('매수', ['2025.01.02', '매수', '80,000원', '125주', '10,000,000원'])
  await investor.canFilterTrades('매도', ['2025.01.06', '매도', '83,000원', '125주', '10,375,000원'])
  await investor.canSeeAllTrades(2)
})

test('좁은 화면에서 거래 표의 마지막 행과 마지막 열까지 스크롤한다', async ({ investor }) => {
  await investor.hasBuyTrades(15)

  await investor.canScrollTradesAtWidth(320)
})

test('매수만 체결된 경우 매도 탭에 안내를 표시한다', async ({ investor }) => {
  await investor.hasBuyTrades(1)

  await investor.canSeeEmptyTrades('매도', '이 기간에 매도 거래가 없어요.')
})
