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
