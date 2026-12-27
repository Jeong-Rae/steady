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

test('기간을 누르는 즉시 진해지고 선택한 기간은 마우스를 올려도 강조된다', async ({ page }) => {
  const period = page.getByRole('button', { name: /3\s*개월/ })
  await period.hover()
  await page.mouse.down()
  await expect(period).toHaveCSS('transition-duration', '0s')
  await expect(period).toHaveCSS('background-color', 'rgba(2, 32, 59, 0.17)')
  await page.mouse.up()
  await expect(period).toHaveAttribute('aria-pressed', 'true')
  await expect(period).toHaveCSS('background-color', 'rgb(218, 225, 255)')
  await period.press('Space')
  await expect(period).toHaveCSS('background-color', 'rgb(218, 225, 255)')
  await page.mouse.move(0, 0)
  await expect(period).toHaveCSS('background-color', 'rgb(239, 242, 255)')
})

test('전략을 키보드로 선택한 뒤 초점이 돌아오고 동작 줄이기를 반영한다', async ({ page }) => {
  const select = page.getByRole('combobox')
  const menu = page.getByRole('listbox')
  await expect(select).toHaveCSS('transition-duration', '0.12s')
  await select.press('Enter')
  await expect(menu).toHaveCSS('animation-duration', '0.14s')
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('option', { name: '매수 후 보유' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(menu).toBeHidden()
  await expect(select).toBeFocused()
  await expect(select).toHaveText('매수 후 보유')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(select).toHaveCSS('transition-duration', '0s')
  await select.click()
  await expect(menu).toHaveCSS('animation-name', 'none')
  await page.keyboard.press('Escape')
  await expect(select).toBeFocused()
})
