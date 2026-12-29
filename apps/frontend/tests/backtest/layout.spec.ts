import { test } from './investor'

test.use({ viewport: { width: 320, height: 720 } })

test('좁은 화면에서 가이드를 닫으면 초점이 돌아온다', async ({ investor }) => {
  await investor.hasResult()


  await investor.canReadGuide()
})

test('좁은 화면에서 차트를 확대하고 닫아도 가로로 넘치지 않는다', async ({ investor }) => {
  await investor.hasResult()


  await investor.canExpandAndCloseChart()
})

for (const width of [320, 379, 380, 381, 390, 960, 961, 1440]) {
  test(`${width}px에서 투자 기간을 변경하고 실행해도 가로로 넘치지 않는다`, async ({ investor }) => {
    await investor.hasResult()


    await investor.canChangeConditionsAtWidth(width)
  })
}
