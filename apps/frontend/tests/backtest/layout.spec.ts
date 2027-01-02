import { desktop, narrowMobile, portrait, shortDesktop, shortMobile, ultrawide, widescreen, widths } from '@tests/viewports'
import { test } from '@tests/backtest/investor'
import { settingsViewports } from '@tests/backtest/settingsViewports'

const desktopResizeSequence = [
  ultrawide,
  widescreen,
  portrait,
  { width: widths.laptop, height: 900 },
  { width: 1366, height: 768 },
  desktop,
] as const

test.use({ viewport: narrowMobile })

test('모바일에서 설정 아래에 투자 결과 요약과 차트가 거래 요약과 내역보다 먼저 보인다', async ({ investor }) => {
  await investor.hasResult()

  await investor.canSeePanelsInOrder(['투자 조건', '투자 결과 요약', '차트', '거래 요약', '거래 내역'])
})

for (const viewport of settingsViewports) {
  test(`${viewport.width}×${viewport.height}에서 설정 헤더와 투자 기간 버튼이 각각 한 줄에 놓이고 날짜 라벨이 화면 너비에 맞게 배치된다`, async ({ investor, page }) => {
    await page.setViewportSize(viewport)
    await investor.hasResult()

    await investor.canSeeSettingsLayout(viewport.width)
  })
}

test('와이드와 세로 모니터에서 일반 화면으로 돌아와도 모든 패널이 한 화면에 들어온다', async ({ investor }) => {
  await investor.hasResult()

  for (const viewport of desktopResizeSequence) {
    await investor.canResizeDesktop(viewport)
  }
})

test('낮은 창에서 거래 요약까지 스크롤해도 상단 메뉴가 보인다', async ({ investor }) => {
  await investor.hasResult()

  await investor.canScrollToSummary(shortDesktop)
})

for (const viewport of [narrowMobile, shortMobile, { width: widths.tabletMax, height: 720 }]) {
  test(`${viewport.width}px에서 투자 조건이 처음부터 펼쳐져 있고 내부 스크롤 없이 모든 입력란을 쓸 수 있다`, async ({ investor, page }) => {
    await page.setViewportSize(viewport)
    await investor.hasResult()


    await investor.canUseOpenSettingsAndCollapse()
  })
}

for (const viewport of [desktop, shortDesktop, { width: widths.desktopMin, height: 720 }]) {
  test(`${viewport.width}×${viewport.height}에서 입력란 끝까지 스크롤해도 실행 버튼 전체가 보인다`, async ({ investor, page }) => {
    await page.setViewportSize(viewport)
    await investor.hasResult()


    await investor.canScrollToContribution()
  })
}

test('낮은 데스크톱 화면에서 긴 금액과 거래 통계를 요약 패널별로 스크롤한다', async ({ investor }) => {
  await investor.hasResult(987_654_321_012_345)

  await investor.canScrollSummaries(desktop)
})

for (const viewport of [narrowMobile, desktop]) {
  test(`${viewport.width}px에서 요약 통화 선택이 최종 자산 오른쪽에 놓인다`, async ({ investor, page }) => {
    await page.setViewportSize(viewport)
    await investor.hasResult()

    await investor.canSeeCurrencyNextToEquity()
  })
}

for (const viewport of [narrowMobile, desktop]) {
  test(`${viewport.width}px에서 캔들, 주가, 누적 손익으로 전환해도 그래프 위치와 크기를 유지한다`, async ({ investor }) => {
    await investor.hasAdditionalDeposit()
    await investor.hasFirstDayInCandle()

    await investor.canKeepChartBounds(viewport)
  })
}

test('화면을 조절하면 거래 요약이 패널 너비에 맞춰 열을 나눈다', async ({ investor }) => {
  await investor.hasResult()

  await investor.canSeeResultColumns(narrowMobile, 1)
  await investor.canSeeResultColumns({ width: 1440, height: 950 }, 2)
  await investor.canSeeResultColumns(widescreen, 3)
  await investor.canSeeResultColumns(portrait, 2)
})
