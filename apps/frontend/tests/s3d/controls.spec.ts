import { expect, test, type Locator } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/tests/s3d/index.html')
})

test('SegmentedControl은 선택 표시를 옮기고 키보드 초점을 밑줄로 구분한다', async ({ page }) => {
  const list = page.getByRole('tablist')
  const first = page.getByRole('tab', { name: '첫째' })
  const second = page.getByRole('tab', { name: '둘째' })
  const indicator = () => readIndicator(list)

  await first.focus()
  expect(await indicator()).toMatchObject({ background: 'rgb(255, 255, 255)', duration: '0.2s', x: 0 })
  expect((await indicator()).shadow).not.toBe('none')

  await first.press('ArrowRight')
  await expect(second).toBeFocused()
  await expect(second).toHaveCSS('outline-style', 'none')
  await expect(second).toHaveCSS('text-decoration-line', 'underline')
  const width = await second.evaluate(el => el.getBoundingClientRect().width)
  await expect.poll(async () => (await indicator()).x).toBeCloseTo(width, 1)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await second.press('Home')
  await expect(first).toBeFocused()
  expect(await indicator()).toMatchObject({ duration: '0s', x: 0 })
})

test('Select는 강제 색상에서도 선택 상자와 항목의 초점이 보인다', async ({ page }) => {
  const select = page.getByRole('combobox', { name: '정렬', exact: true })
  await page.emulateMedia({ forcedColors: 'active' })
  await select.focus()
  await expect(select).toHaveCSS('outline-style', 'solid')
  await select.press('Enter')
  await expect(page.locator('[role=option][data-highlighted]')).toHaveCSS('outline-style', 'solid')
  await page.keyboard.press('Escape')
  await expect(select).toBeFocused()
})

test('Select는 키보드 선택 후 초점을 복원하고 동작 줄이기를 반영한다', async ({ page }) => {
  const select = page.getByRole('combobox', { name: '정렬', exact: true })
  const menu = page.getByRole('listbox')
  await expect(select).toHaveCSS('transition-duration', '0.12s')
  await select.press('Enter')
  await expect(menu).toHaveCSS('animation-duration', '0.14s')
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('option', { name: '오래된순' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(menu).toBeHidden()
  await expect(select).toBeFocused()
  await expect(select).toHaveText('오래된순')

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(select).toHaveCSS('transition-duration', '0s')
  await select.click()
  await expect(menu).toHaveCSS('animation-name', 'none')
  await page.keyboard.press('Escape')
  await expect(select).toBeFocused()
})

test('아이콘 Select에서 마우스로 선택하면 버튼에 테두리가 남지 않는다', async ({ page }) => {
  const select = page.getByRole('combobox', { name: '정렬 아이콘' })
  await select.click()
  await page.getByRole('option', { name: '오래된순' }).click()
  await expect(select).toBeFocused()
  await expect(select).toHaveCSS('outline-style', 'none')
  await expect(select).toHaveCSS('box-shadow', 'none')

  await select.press('Enter')
  await expect(page.getByRole('option', { name: '오래된순' })).toBeFocused()
  await page.keyboard.press('ArrowUp')
  await expect(page.getByRole('option', { name: '최신순' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(select).toHaveAccessibleName('정렬 아이콘: 최신순')
  await expect(select).toBeFocused()
  await expect(select).not.toHaveCSS('outline-style', 'none')
})

test('UnitInput은 강제 색상에서도 입력란 전체에 초점이 보인다', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' })
  const cash = page.getByLabel('금액')
  await cash.focus()
  await expect(cash.locator('..')).toHaveCSS('outline-style', 'solid')
})

test('Button의 weak 스타일은 누르는 순간과 선택 상태를 구분한다', async ({ page }) => {
  const button = page.getByRole('button', { name: '선택' })

  await button.hover()
  await page.mouse.down()
  await expect(button).toHaveCSS('transition-duration', '0s')
  await expect(button).toHaveCSS('background-color', 'rgb(209, 214, 219)')

  await page.mouse.up()
  await expect(button).toHaveAttribute('aria-pressed', 'true')
  await expect(button).toHaveCSS('background-color', 'color(srgb 0.529412 0.623529 1 / 0.34)')
  await button.press('Space')
  await expect(button).toHaveCSS('background-color', 'color(srgb 0.529412 0.623529 1 / 0.34)')

  await page.mouse.move(0, 0)
  await expect(button).toHaveCSS('background-color', 'color(srgb 0.529412 0.623529 1 / 0.15)')
})

test('Button의 fill 스타일은 초점, 마우스 위치와 누름 상태에 따라 달라진다', async ({ page }) => {
  const button = page.getByRole('button', { name: '확인' })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(button).toHaveCSS('background-color', 'rgb(76, 89, 215)')
  await expect(button).toHaveCSS('color', 'rgb(255, 255, 255)')
  await button.focus()
  await expect(button).toHaveCSS('outline-color', 'rgb(76, 89, 215)')
  await expect(button).toHaveCSS('outline-style', 'solid')

  await button.hover()
  await expect(button).toHaveCSS('background-color', 'rgb(66, 75, 199)')
  await page.mouse.down()
  await expect(button).toHaveCSS('background-color', 'rgb(57, 63, 177)')
  await page.mouse.move(0, 0)
  await page.mouse.up()
})

test('Button의 fill 스타일은 비활성 상태에서 배경색만 흐려진다', async ({ page }) => {
  const button = page.getByRole('button', { name: '비활성' })
  await expect(button).toHaveCSS('background-color', 'color(srgb 0.529412 0.623529 1 / 0.7)')
  await expect(button).toHaveCSS('opacity', '1')
})

test('브랜드와 모드에 따라 버튼과 차트 색상이 바뀌고 시장 색상은 모드만 따른다', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const button = page.getByRole('button', { name: '확인' })

  for (const [brand, standard, investing] of [
    ['s3d-indigo', '#5769E3', '#4C59D7'],
    ['epv', '#7B80FF', '#706EFF'],
    ['deep', '#3E488D', '#374087'],
  ]) {
    for (const theme of ['standard', 'investing']) {
      const colors = await applyThemeAndReadColors(button, brand, theme)
      const fill = theme === 'standard' ? standard : investing
      const [up, down] = theme === 'standard' ? ['#F74957', '#428FFF'] : ['#F71034', '#3380F9']
      expect(colors, brand + ' / ' + theme).toEqual({ button: fill, line: fill, focus: fill, up, down, border: '#D1D6DB' })
    }
  }
})

test('하위 브랜드와 테마를 바꾸면 버튼과 열린 선택 목록에 함께 적용된다', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const button = page.getByRole('button', { name: '확인' })
  await page.locator('#root').evaluate(root => { root.dataset.s3dBrand = 'epv' })
  await expect(button).toHaveCSS('background-color', 'rgb(112, 110, 255)')
  await page.getByRole('combobox', { name: '정렬', exact: true }).click()
  const selected = page.getByRole('option', { name: '최신순' })
  await expect(selected).toHaveCSS('color', 'rgb(112, 110, 255)')
  await page.locator('#root').evaluate(root => { root.dataset.s3dTheme = 'standard' })
  await expect(selected).toHaveCSS('color', 'rgb(123, 128, 255)')
  await page.keyboard.press('Escape')
  await button.hover()
  await expect(button).toHaveCSS('background-color', 'rgb(112, 110, 255)')
  await page.mouse.down()
  await expect(button).toHaveCSS('background-color', 'rgb(112, 110, 255)')
  await page.mouse.up()
})

test('하위 테마는 상위 브랜드와 미국 시장의 등락 방향을 유지한다', async ({ page }) => {
  const colors = await page.locator('#root').evaluate(root => {
    Object.assign(document.documentElement.dataset, { s3dBrand: 'deep', market: 'us' })
    root.dataset.s3dTheme = 'standard'
    const style = getComputedStyle(root)
    return ['line', 'up', 'down'].map(slot => style.getPropertyValue('--s3d-comp-chart-' + slot + '-stroke').trim().toUpperCase())
  })
  expect(colors).toEqual(['#3E488D', '#00AD69', '#F74957'])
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

function applyThemeAndReadColors(button: Locator, brand: string, theme: string) {
  return button.evaluate((button, { brand, theme }) => {
    Object.assign(document.documentElement.dataset, { s3dBrand: brand, s3dTheme: theme })
    const style = getComputedStyle(button)
    const context = document.createElement('canvas').getContext('2d')!
    context.fillStyle = style.backgroundColor
    const token = (name: string) => style.getPropertyValue('--s3d-comp-' + name).trim().toUpperCase()
    return {
      button: context.fillStyle.toUpperCase(),
      line: token('chart-line-stroke'),
      focus: token('form-stroke-focus'),
      up: token('chart-up-stroke'),
      down: token('chart-down-stroke'),
      border: token('form-stroke'),
    }
  }, { brand, theme })
}
