import { beforeEach, expect, test } from 'vitest'
import { commands, page, userEvent, type Locator } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Controls } from './controls'

let root: HTMLElement

beforeEach(async () => {
  Object.assign(document.documentElement.dataset, { s3dBrand: 's3d-indigo', s3dTheme: 'investing', market: 'kr' })
  await commands.emulateMedia({ reducedMotion: 'no-preference', forcedColors: 'none' })
  await userEvent.pointer({ coords: { x: 0, y: 0 } })
  root = (await render(<Controls />)).container
})

test('SegmentedControl은 선택 표시를 옮기고 키보드 초점을 밑줄로 구분한다', async () => {
  const list = page.getByRole('tablist')
  const first = page.getByRole('tab', { name: '첫째' })
  const second = page.getByRole('tab', { name: '둘째' })
  const indicator = () => readIndicator(list)

  first.element().focus()
  expect(indicator()).toMatchObject({ background: 'rgb(255, 255, 255)', duration: '0.2s', x: 0 })
  expect(indicator().shadow).not.toBe('none')

  await userEvent.keyboard('{ArrowRight}')
  await expect.element(second).toHaveFocus()
  await expect.element(second).toHaveStyle('outline-style: none')
  await expect.element(second).toHaveStyle('text-decoration-line: underline')
  const width = second.element().getBoundingClientRect().width
  await expect.poll(() => indicator().x).toBeCloseTo(width, 1)

  await commands.emulateMedia({ reducedMotion: 'reduce' })
  await userEvent.keyboard('{Home}')
  await expect.element(first).toHaveFocus()
  expect(indicator()).toMatchObject({ duration: '0s', x: 0 })
})

test('Select는 강제 색상에서도 선택 상자와 항목의 초점이 보인다', async () => {
  const select = page.getByRole('combobox', { name: '정렬', exact: true })
  await commands.emulateMedia({ forcedColors: 'active' })
  select.element().focus()
  await expect.element(select).toHaveStyle('outline-style: solid')
  await userEvent.keyboard('{Enter}')
  await expect.element(page.getByRole('option', { name: '최신순' })).toHaveStyle('outline-style: solid')
  await userEvent.keyboard('{Escape}')
  await expect.element(select).toHaveFocus()
})

test('Select는 키보드 선택 후 초점을 복원하고 동작 줄이기를 반영한다', async () => {
  const select = page.getByRole('combobox', { name: '정렬', exact: true })
  const menu = page.getByRole('listbox')
  await expect.element(select).toHaveStyle('transition-duration: 0.12s')
  select.element().focus()
  await userEvent.keyboard('{Enter}')
  await expect.element(menu).toHaveStyle('animation-duration: 0.14s')
  await userEvent.keyboard('{ArrowDown}')
  await expect.element(page.getByRole('option', { name: '오래된순' })).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  await expect.element(menu).not.toBeInTheDocument()
  await expect.element(select).toHaveFocus()
  await expect.element(select).toHaveTextContent('오래된순')

  await commands.emulateMedia({ reducedMotion: 'reduce' })
  await expect.element(select).toHaveStyle('transition-duration: 0s')
  await select.click()
  await expect.element(menu).toHaveStyle('animation-name: none')
  await userEvent.keyboard('{Escape}')
  await expect.element(select).toHaveFocus()
})

test('아이콘 Select에서 마우스로 선택하면 버튼에 테두리가 남지 않는다', async () => {
  const select = page.getByRole('combobox', { name: /^정렬 아이콘:/ })
  await select.click()
  await page.getByRole('option', { name: '오래된순' }).click()
  await expect.element(select).toHaveFocus()
  await expect.element(select).toHaveStyle('outline-style: none')
  await expect.element(select).toHaveStyle('box-shadow: none')

  await userEvent.keyboard('{Enter}')
  await expect.element(page.getByRole('option', { name: '오래된순' })).toHaveFocus()
  await userEvent.keyboard('{ArrowUp}')
  await expect.element(page.getByRole('option', { name: '최신순' })).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  await expect.element(select).toHaveAccessibleName('정렬 아이콘: 최신순')
  await expect.element(select).toHaveFocus()
  await expect.element(select).not.toHaveStyle('outline-style: none')
})

test('UnitInput은 강제 색상에서도 입력란 전체에 초점이 보인다', async () => {
  await commands.emulateMedia({ forcedColors: 'active' })
  const cash = page.getByLabelText('금액')
  cash.element().focus()
  await expect.element(cash.element().parentElement!).toHaveStyle('outline-style: solid')
})

test('Button의 weak 스타일은 누르는 순간과 선택 상태를 구분한다', async () => {
  const button = page.getByRole('button', { name: '선택' })

  await button.hover()
  await userEvent.pointer({ target: button, keys: '[MouseLeft>]' })
  await expect.element(button).toHaveStyle('transition-duration: 0s')
  await expect.element(button).toHaveStyle('background-color: rgb(209, 214, 219)')

  await userEvent.pointer('[/MouseLeft]')
  await expect.element(button).toHaveAttribute('aria-pressed', 'true')
  await expect.element(button).toHaveStyle('background-color: color(srgb 0.529412 0.623529 1 / 0.34)')
  await userEvent.keyboard('[Space]')
  await expect.element(button).toHaveStyle('background-color: color(srgb 0.529412 0.623529 1 / 0.34)')

  await userEvent.pointer({ coords: { x: 0, y: 0 } })
  await expect.element(button).toHaveStyle('background-color: color(srgb 0.529412 0.623529 1 / 0.15)')
})

test('Button의 fill 스타일은 초점, 마우스 위치와 누름 상태에 따라 달라진다', async () => {
  const button = page.getByRole('button', { name: '확인' })
  await commands.emulateMedia({ reducedMotion: 'reduce' })
  await expect.element(button).toHaveStyle('background-color: rgb(76, 89, 215)')
  await expect.element(button).toHaveStyle('color: rgb(255, 255, 255)')
  button.element().focus()
  await expect.element(button).toHaveStyle('outline-color: rgb(76, 89, 215)')
  await expect.element(button).toHaveStyle('outline-style: solid')

  await button.hover()
  await expect.element(button).toHaveStyle('background-color: rgb(66, 75, 199)')
  await userEvent.pointer({ target: button, keys: '[MouseLeft>]' })
  await expect.element(button).toHaveStyle('background-color: rgb(57, 63, 177)')
  await userEvent.pointer({ coords: { x: 0, y: 0 } })
  await userEvent.pointer('[/MouseLeft]')
})

test('Button의 fill 스타일은 비활성 상태에서 배경색만 흐려진다', async () => {
  const button = page.getByRole('button', { name: '비활성' })
  await expect.element(button).toHaveStyle('background-color: color(srgb 0.529412 0.623529 1 / 0.7)')
  await expect.element(button).toHaveStyle('opacity: 1')
})

test('브랜드와 모드에 따라 버튼과 차트 색상이 바뀌고 시장 색상은 모드만 따른다', async () => {
  await commands.emulateMedia({ reducedMotion: 'reduce' })
  const button = page.getByRole('button', { name: '확인' })

  for (const [brand, standard, investing] of [
    ['s3d-indigo', '#5769E3', '#4C59D7'],
    ['epv', '#7B80FF', '#706EFF'],
    ['deep', '#3E488D', '#374087'],
  ]) {
    for (const theme of ['standard', 'investing']) {
      const colors = applyThemeAndReadColors(button, brand, theme)
      const fill = theme === 'standard' ? standard : investing
      const [up, down] = theme === 'standard' ? ['#F74957', '#428FFF'] : ['#F71034', '#3380F9']
      expect(colors, brand + ' / ' + theme).toEqual({ button: fill, line: fill, focus: fill, up, down, border: '#D1D6DB' })
    }
  }
})

test('하위 브랜드와 테마를 바꾸면 버튼과 열린 선택 목록에 함께 적용된다', async () => {
  await commands.emulateMedia({ reducedMotion: 'reduce' })
  const button = page.getByRole('button', { name: '확인' })
  root.dataset.s3dBrand = 'epv'
  await expect.element(button).toHaveStyle('background-color: rgb(112, 110, 255)')
  await page.getByRole('combobox', { name: '정렬', exact: true }).click()
  const selected = page.getByRole('option', { name: '최신순' })
  await expect.element(selected).toHaveStyle('color: rgb(112, 110, 255)')
  root.dataset.s3dTheme = 'standard'
  await expect.element(selected).toHaveStyle('color: rgb(123, 128, 255)')
  await userEvent.keyboard('{Escape}')
  await button.hover()
  await expect.element(button).toHaveStyle('background-color: rgb(112, 110, 255)')
  await userEvent.pointer({ target: button, keys: '[MouseLeft>]' })
  await expect.element(button).toHaveStyle('background-color: rgb(112, 110, 255)')
  await userEvent.pointer('[/MouseLeft]')
})

test('하위 테마는 상위 브랜드와 미국 시장의 등락 방향을 유지한다', async () => {
  Object.assign(document.documentElement.dataset, { s3dBrand: 'deep', market: 'us' })
  root.dataset.s3dTheme = 'standard'
  const style = getComputedStyle(root)
  const colors = ['line', 'up', 'down'].map(slot => style.getPropertyValue('--s3d-comp-chart-' + slot + '-stroke').trim().toUpperCase())
  expect(colors).toEqual(['#3E488D', '#00AD69', '#F74957'])
})

function readIndicator(list: Locator) {
  const style = getComputedStyle(list.element(), '::before')
  return {
    background: style.backgroundColor,
    shadow: style.boxShadow,
    duration: style.transitionDuration,
    x: new DOMMatrix(style.transform === 'none' ? undefined : style.transform).m41,
  }
}

function applyThemeAndReadColors(button: Locator, brand: string, theme: string) {
  Object.assign(document.documentElement.dataset, { s3dBrand: brand, s3dTheme: theme })
  const style = getComputedStyle(button.element())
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
}
