import { test } from '@tests/backtest/investor'
import { narrowMobile } from '@tests/viewports'

test('요약만 달러로 바꾸면 투자 조건과 거래 내역을 유지한다', async ({ investor }) => {
  await investor.hasResult()
  await investor.canConvertSummaryOnly('6,916.667달러')
})

test.describe('모바일 투자 결과 요약', () => {
  test.use({ viewport: narrowMobile })

  test('전량 매도한 결과의 상세 정보를 차례로 열고 닫는다', async ({ investor }) => {
    await investor.hasResult()

    await investor.canInspectSummary('자산 구성', ['보유 주식0원', '보유 현금10,375,000원', '현금 100%'])
    await investor.canInspectSummary('투자 손익 상세', ['실현 손익+375,000원', '평가 손익0원'])
    await investor.canInspectSummary('수익률과 위험', ['+3.75%', '-2.38%', '미회복'])
  })
})
