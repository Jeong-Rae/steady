import { expect, test, type Locator } from '@playwright/test'
import { openBacktest } from './backtestFlow'

test('배포용 CSS에서 흰 선택 표시가 이동하고 키보드 초점은 밑줄로 구분된다', async ({ page }) => {
  await openBacktest(page)
  const list = page.getByRole('tablist')
  const equity = page.getByRole('tab', { name: '자산 추이' })
  const price = page.getByRole('tab', { name: '주가' })
  const indicator = () => readIndicator(list)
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
  const { strategy: select, cash } = await openBacktest(page)
  await page.emulateMedia({ forcedColors: 'active' })
  await select.focus()
  await expect(select).toHaveCSS('outline-style', 'solid')
  await select.press('Enter')
  await expect(page.locator('[role=option][data-highlighted]')).toHaveCSS('outline-style', 'solid')
  await page.keyboard.press('Escape')
  await expect(select).toBeFocused()
  await cash.focus()
  await expect(cash.locator('..')).toHaveCSS('outline-style', 'solid')
})

test('기간을 누르는 즉시 진해지고 선택한 기간은 마우스를 올려도 강조된다', async ({ page }) => {
  const { threeMonths: period } = await openBacktest(page)
  await period.hover()
  await page.mouse.down()
  await expect(period).toHaveCSS('transition-duration', '0s')
  await expect(period).toHaveCSS('background-color', 'rgb(209, 214, 219)')
  await page.mouse.up()
  await expect(period).toHaveAttribute('aria-pressed', 'true')
  await expect(period).toHaveCSS('background-color', 'color(srgb 0.529412 0.623529 1 / 0.34)')
  await period.press('Space')
  await expect(period).toHaveCSS('background-color', 'color(srgb 0.529412 0.623529 1 / 0.34)')
  await page.mouse.move(0, 0)
  await expect(period).toHaveCSS('background-color', 'color(srgb 0.529412 0.623529 1 / 0.15)')
})

test('전략을 키보드로 선택한 뒤 초점이 돌아오고 동작 줄이기를 반영한다', async ({ page }) => {
  const { strategy: select } = await openBacktest(page)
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

test('브랜드와 모드에 따라 실행 버튼과 차트 색상이 바뀌고 시장 색상은 모드만 따른다', async ({ page }) => {
  const { run, start } = await openBacktest(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(run).toHaveCSS('background-color', 'rgb(76, 89, 215)')
  await expect(run).toHaveCSS('color', 'rgb(255, 255, 255)')
  await run.focus()
  await expect(run).toHaveCSS('outline-color', 'rgb(76, 89, 215)')
  await expect(run).toHaveCSS('outline-style', 'solid')
  await run.hover()
  await expect(run).toHaveCSS('background-color', 'rgb(66, 75, 199)')
  await page.mouse.down()
  await expect(run).toHaveCSS('background-color', 'rgb(57, 63, 177)')
  await page.mouse.move(0, 0)
  await page.mouse.up()

  await start.fill('')
  await expect(run).toHaveCSS('background-color', 'color(srgb 0.529412 0.623529 1 / 0.7)')
  await expect(run).toHaveCSS('opacity', '1')
  await start.fill('2025-01-02')

  for (const [brand, standard, investing] of [
    ['a3', '#5769E3', '#4C59D7'],
    ['epv', '#7B80FF', '#706EFF'],
    ['deep', '#3E488D', '#374087'],
  ]) {
    for (const theme of ['standard', 'investing']) {
      const colors = await applyThemeAndReadColors(run, brand, theme)
      const fill = theme === 'standard' ? standard : investing
      const market = theme === 'standard' ? ['#F74957', '#428FFF'] : ['#F71034', '#3380F9']
      expect(colors).toEqual([fill, fill, fill, ...market, '#D1D6DB'])
    }
  }
})

function readIndicator(list: Locator) {
  return list.evaluate(node => {
    const style = getComputedStyle(node, '::before')
    return {
      background: style.backgroundColor,
      shadow: style.boxShadow,
      duration: style.transitionDuration,
      x: new DOMMatrix(style.transform === 'none' ? undefined : style.transform).m41,
    }
  })
}

function applyThemeAndReadColors(run: Locator, brand: string, theme: string) {
  return run.evaluate((button, { brand, theme }) => {
    Object.assign(document.documentElement.dataset, { s3dBrand: brand, s3dTheme: theme })
    const style = getComputedStyle(button)
    const context = document.createElement('canvas').getContext('2d')!
    context.fillStyle = style.backgroundColor
    const token = (name: string) => style.getPropertyValue('--s3d-comp-' + name).trim().toUpperCase()
    return [context.fillStyle.toUpperCase(), token('chart-line'), token('form-focus'),
      token('chart-up'), token('chart-down'), token('form-border')]
  }, { brand, theme })
}
