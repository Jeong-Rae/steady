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

test('매도만 선택하고 요약을 접었다 펼쳐도 전체 투자 경험과 선택을 유지한다', async ({ investor }) => {
  await investor.hasResult()

  await investor.canReviewExperienceAfterFiltering('매도', [
    '4거래일 중 보합 1일', '손실 25%', '수익 50%', '-250,000원', '+312,500원',
    '미회복 · 2일 경과', '보유 2일 (50%)', '매수 1회', '매도 1회',
  ])
})
