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

  test('첫 거래일에 하락하고 다음 날 상승하면 각 거래일을 표시한다', async ({ investor }) => {
    await investor.hasRecoveredFromFirstDayLoss()

    await investor.canReadSummary([
      '고점 대비 최대 하락률-10.00%',
      '가장 길었던 하락1거래일2025.01.02',
      '가장 길었던 상승1거래일2025.01.03',
    ])
  })

  test('고점 회복 여부와 관계없이 가장 길었던 연속 하락과 상승을 표시한다', async ({ investor }) => {
    await investor.hasResult()

    await investor.canReadSummary([
      '실현 손익+375,000원', '평가 손익0원', '기간 수익률+3.75%', '고점 대비 최대 하락률-2.38%',
      '가장 길었던 하락1거래일2025.01.03',
      '가장 길었던 상승1거래일2025.01.02',
    ])
  })
})
