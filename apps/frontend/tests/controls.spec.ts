import { expect, test } from '@playwright/test'
import { result } from './backtestFixture'

test.beforeEach(async ({ page }) => {
  await page.route('**/api/backtests', route => route.fulfill({ json: result }))
  await page.goto('/')
})

test('배포용 CSS에서 흰 선택 표시가 이동하고 키보드 초점은 밑줄로 구분된다', async ({ page }) => {
  const list = page.getByRole('tablist')
  const equity = page.getByRole('tab', { name: '자산 추이' })
  const price = page.getByRole('tab', { name: '주가' })
  const indicator = () => list.evaluate(node => {
    const style = getComputedStyle(node, '::before')
    return {
      background: style.backgroundColor,
      shadow: style.boxShadow,
      duration: style.transitionDuration,
      x: new DOMMatrix(style.transform === 'none' ? undefined : style.transform).m41,
    }
  })
  await equity.focus()
  expect(await indicator()).toMatchObject({ background: 'rgb(255, 255, 255)', duration: '0.2s', x: 0 })
  expect((await indicator()).shadow).not.toBe('none')
  await equity.press('ArrowRight')
  await expect(price).toBeFocused()
  await expect(price).toHaveCSS('outline-style', 'none')
  await expect(price).toHaveCSS('text-decoration-line', 'underline')
  const width = await price.evaluate(el => el.getBoundingClientRect().width)
  await expect.poll(async () => (await indicator()).x).toBeCloseTo(width, 1)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await price.press('Home')
  await expect(equity).toBeFocused()
  expect(await indicator()).toMatchObject({ duration: '0s', x: 0 })
})

test('강제 색상에서도 전략과 투자금의 초점이 보인다', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' })
  const select = page.getByRole('combobox')
  await select.focus()
  await expect(select).toHaveCSS('outline-style', 'solid')
  await select.press('Enter')
  await expect(page.locator('[role=option][data-highlighted]')).toHaveCSS('outline-style', 'solid')
  await page.keyboard.press('Escape')
  await expect(select).toBeFocused()
  const cash = page.getByLabel('초기 투자금')
  await cash.focus()
  await expect(cash.locator('..')).toHaveCSS('outline-style', 'solid')
})
