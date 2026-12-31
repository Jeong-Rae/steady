import { test } from './investor'

test.use({ viewport: { width: 320, height: 720 } })

test('모바일에서 설정 아래에 평가가치와 차트가 거래 요약과 내역보다 먼저 보인다', async ({ investor }) => {
  await investor.hasResult()

  await investor.canSeePanelsInOrder(['백테스트 설정', '평가가치', '차트', '거래 요약', '거래 내역'])
})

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

for (const width of [320, 1280]) {
  test(`${width}px에서 설정을 열면 원과 달러 기호가 각 버튼 중앙에 보인다`, async ({ investor }) => {
    await investor.hasResult()

    await investor.canSeeCenteredCurrencySymbols(width)
  })
}

for (const width of [320, 379, 380, 381, 390, 640, 641, 960, 961, 1440]) {
  test(`${width}px에서 투자 기간을 변경하고 실행해도 가로로 넘치지 않는다`, async ({ investor }) => {
    await investor.hasResult()


    await investor.canChangeConditionsAtWidth(width)
  })
}

test('모바일에서는 시작일 달력이 화면 하단에 열린다', async ({ investor }) => {
  await investor.hasResult()

  await investor.canOpenDateSheet(640)
})

test.describe('높이가 낮은 화면', () => {
  test.use({ viewport: { width: 375, height: 440 } })

  test('달력 손잡이를 아래로 끌어 닫으면 확인하지 않은 날짜가 취소된다', async ({ investor }) => {
    await investor.hasResult()

    await investor.canDismissDateSheet('2025-01-01')
  })
})

for (const width of [768, 1280]) {
  test(`${width}px에서는 달력 옆의 종료일을 누르면 팝오버가 닫히고 입력할 수 있다`, async ({ investor }) => {
    await investor.hasResult()

    await investor.canOpenDatePopover(width)
  })
}

test('와이드와 세로 모니터에서 일반 화면으로 돌아와도 모든 패널이 한 화면에 들어온다', async ({ investor }) => {
  await investor.hasResult()

  await investor.canResizeDesktop(3440, 1440)
  await investor.canResizeDesktop(2560, 1440)
  await investor.canResizeDesktop(1080, 1920)
  await investor.canResizeDesktop(1440, 900)
  await investor.canResizeDesktop(1366, 768)
  await investor.canResizeDesktop(1280, 720)
})

test('낮은 창에서 거래 요약까지 스크롤해도 상단 메뉴가 보인다', async ({ investor }) => {
  await investor.hasResult()

  await investor.canScrollToSummary(1280, 620)
})
