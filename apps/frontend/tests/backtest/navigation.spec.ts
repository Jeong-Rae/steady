import { narrowMobile, shortMobile, widths } from '@tests/viewports'
import { test } from '@tests/backtest/investor'
import { settingsViewports } from '@tests/backtest/settingsViewports'

const currencyWidths = [widths.narrowMobile, widths.desktop] as const
const datePopoverWidths = [widths.tablet, widths.desktop] as const

test.use({ viewport: narrowMobile })

test('좁은 화면에서 가이드 끝까지 읽어도 닫기 버튼이 보이고 닫으면 초점이 돌아온다', async ({ investor }) => {
  await investor.hasResult()

  await investor.canReadGuide()
})

test('좁은 화면에서 가이드 하단의 확인을 누르면 가이드가 닫히고 초점이 돌아온다', async ({ investor }) => {
  await investor.hasResult()

  await investor.canConfirmGuide()
})

test('좁은 화면에서 차트를 확대하고 닫아도 가로로 넘치지 않는다', async ({ investor }) => {
  await investor.hasResult()

  await investor.canExpandAndCloseChart()
})

for (const width of currencyWidths) {
  test(`${width}px에서 설정을 열면 원과 달러 기호가 각 버튼 중앙에 보인다`, async ({ investor }) => {
    await investor.hasResult()

    await investor.canSeeCenteredCurrencySymbols(width)
  })
}

test('모바일에서는 시작일 달력이 화면 하단에 열린다', async ({ investor }) => {
  await investor.hasResult()

  await investor.canOpenDateSheet(widths.mobileMax)
})

test.describe('높이가 낮은 화면', () => {
  test.use({ viewport: shortMobile })

  test('달력 손잡이를 아래로 끌어 닫으면 확인하지 않은 날짜가 취소된다', async ({ investor }) => {
    await investor.hasResult()

    await investor.canDismissDateSheet('2025-01-01')
  })
})

for (const width of datePopoverWidths) {
  test(`${width}px에서는 달력 옆의 종료일을 누르면 팝오버가 닫히고 입력할 수 있다`, async ({ investor }) => {
    await investor.hasResult()

    await investor.canOpenDatePopover(width)
  })
}

for (const viewport of settingsViewports) {
  test(`${viewport.width}×${viewport.height}에서 투자 기간을 변경하고 실행해도 가로로 넘치지 않는다`, async ({ investor, page }) => {
    await page.setViewportSize(viewport)
    await investor.hasResult()

    await investor.canChangeConditions()
  })
}
