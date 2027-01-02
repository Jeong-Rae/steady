import { test } from '@tests/backtest/investor'
import { narrowMobile } from '@tests/viewports'

test('요약만 달러로 바꾸면 투자 조건과 거래 내역을 유지한다', async ({ investor }) => {
  await investor.hasResult()
  await investor.canConvertSummaryOnly('6,916.667달러')
})

test('마우스와 키보드로 최대 하락률의 계산 기준을 확인한다', async ({ investor }) => {
  await investor.hasResult()
  await investor.canReadRiskHelp()
})

test.describe('모바일 투자 결과 요약', () => {
  test.use({ viewport: narrowMobile, hasTouch: true })

  test('손익 용어 옆의 도움말을 눌러 설명을 읽는다', async ({ investor }) => {
    await investor.hasResult()

    await investor.canReadMetricHelp('실현 손익', '평균 매입 단가')
    await investor.canReadMetricHelp('평가 손익', '마지막 거래일의 평가액')
  })

  test('첫 거래일부터 하락하면 투자 시작일과 고점을 회복한 날짜를 표시한다', async ({ investor }) => {
    await investor.hasRecoveredFromFirstDayLoss()

    await investor.canReadSummary([
      '최대 하락률(MDD)-10.00%',
      '고점부터 저점까지1거래일2025.01.01 ~ 2025.01.02',
      '저점부터 회복까지1거래일2025.01.02 ~ 2025.01.03',
    ])
  })

  test('실현 손익과 최대 하락률, 미회복 구간을 요약에서 바로 확인한다', async ({ investor }) => {
    await investor.hasResult()

    await investor.canReadSummary([
      '실현 손익+375,000원', '평가 손익0원', '기간 수익률+3.75%', '최대 하락률(MDD)-2.38%',
      '고점부터 저점까지1거래일2025.01.02 ~ 2025.01.03',
      '저점부터 회복까지미회복 · 2거래일2025.01.03 ~ 2025.01.07',
    ])
  })
})
