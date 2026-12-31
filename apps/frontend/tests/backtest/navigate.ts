import { expect, type Page } from '@playwright/test'
import { defaultHeight, type Viewport, widths } from '../viewports'

const datePopoverHeight = 760

export function navigate(page: Page) {
  const dialog = page.getByRole('dialog')

  async function fitsScreen() {
    await expect.poll(() => page.evaluate(() =>
      document.documentElement.scrollWidth <= window.innerWidth,
    )).toBe(true)
  }

  return {
    async canSeePanelsInOrder(names: string[]) {
      let bottom = 0
      for (const name of names) {
        const panel = page.getByLabel(name, { exact: true })
        await expect(panel).toBeVisible()
        const bounds = (await panel.boundingBox())!
        expect(bounds.y, name).toBeGreaterThanOrEqual(bottom)
        bottom = bounds.y + bounds.height
      }
    },

    async canSeeCenteredCurrencySymbols(width: number) {
      await page.setViewportSize({ width, height: defaultHeight })
      if (width <= widths.tabletMax) await page.getByRole('button', { name: '조건 변경' }).click()
      const options = page.getByRole('radiogroup', { name: '표시 통화' }).getByRole('radio')
      await expect(options).toHaveText(['₩', '$'])
      await page.evaluate(() => document.fonts.ready.then(() => undefined))
      for (const option of await options.all()) {
        const offset = await option.evaluate(button => {
          const range = document.createRange()
          range.selectNodeContents(button)
          const symbol = range.getBoundingClientRect()
          const box = button.getBoundingClientRect()
          return {
            x: symbol.x + symbol.width / 2 - (box.x + box.width / 2),
            y: symbol.y + symbol.height / 2 - (box.y + box.height / 2),
          }
        })
        expect(Math.abs(offset.x)).toBeLessThan(1)
        expect(Math.abs(offset.y)).toBeLessThan(1)
      }
    },

    async canResizeDesktop({ width, height }: Viewport) {
      await page.setViewportSize({ width, height })
      const main = page.getByRole('main')
      const chart = page.getByRole('region', { name: '차트', exact: true })
      const settings = page.getByRole('complementary', { name: '백테스트 설정' })
      await expect(chart.getByRole('slider')).toBeVisible()
      await fitsScreen()
      await expect(main).toBeInViewport({ ratio: 1 })
      for (const panel of await main.locator(':scope > [aria-label]').all()) {
        await expect(panel).toBeInViewport({ ratio: 1 })
      }
      const frame = (await main.boundingBox())!
      expect(frame.x).toBeGreaterThanOrEqual(24)
      expect(width - frame.x - frame.width).toBeCloseTo(frame.x, 1)
      const bounds = (await chart.boundingBox())!
      const controls = (await settings.boundingBox())!
      if (height > width) {
        expect(bounds.width).toBe(frame.width)
        expect(bounds.y + bounds.height).toBeLessThan(controls.y)
      } else {
        expect(bounds.y).toBe(controls.y)
        expect(bounds.height).toBe(controls.height)
        expect(bounds.width).toBeGreaterThan(width * 0.4)
      }
      await expect.poll(() => chart.evaluate(el => el.scrollHeight - el.clientHeight)).toBe(0)
    },

    async canScrollToSummary({ width, height }: Viewport) {
      await page.setViewportSize({ width, height })
      const summary = page.getByRole('region', { name: '거래 요약' })
      await summary.scrollIntoViewIfNeeded()
      await expect(summary).toBeInViewport({ ratio: 1 })
      await expect(page.getByRole('banner')).toBeInViewport({ ratio: 1 })
    },

    async canConfirmGuide() {
      const guide = page.getByRole('button', { name: '이용 가이드' })
      await guide.click()
      await dialog.getByRole('region', { name: '가이드 본문' }).press('End')

      const confirm = dialog.getByRole('button', { name: '확인' })
      await expect(confirm).toBeInViewport({ ratio: 1 })
      await confirm.click()

      await expect(dialog).toHaveCount(0)
      await expect(guide).toBeFocused()
    },

    async canReadGuide() {
      const guide = page.getByRole('button', { name: '이용 가이드' })
      await guide.click()
      const content = dialog.getByRole('region', { name: '가이드 본문' })
      await expect(content).toContainText('레인지바')
      await content.press('End')
      await expect(content.getByText(/과거 수익률/)).toBeInViewport({ ratio: 0.99 })
      await expect(dialog.getByRole('button', { name: '닫기' })).toBeInViewport({ ratio: 0.99 })
      await expect(dialog).toBeInViewport({ ratio: 0.99 })
      await fitsScreen()
      await page.keyboard.press('Escape')
      await expect(guide).toBeFocused()
    },

    async canExpandAndCloseChart() {
      await page.getByRole('button', { name: '차트 확대' }).click()
      await expect(dialog.getByRole('slider')).toBeVisible()
      await expect(dialog).toBeInViewport({ ratio: 0.99 })
      await fitsScreen()
      await page.getByRole('button', { name: '차트 축소' }).click()
      await expect(dialog).toHaveCount(0)
      await fitsScreen()
    },

    async canOpenDateSheet(width: number) {
      await page.setViewportSize({ width, height: defaultHeight })
      await page.getByRole('button', { name: '조건 변경' }).click()
      await page.getByRole('button', { name: '시작일 달력 열기' }).click()

      await expect(dialog).toBeInViewport({ ratio: 0.99 })
      const sheet = await dialog.boundingBox()
      expect(sheet?.width).toBe(width)
      expect(sheet!.y + sheet!.height).toBe(defaultHeight)
      await page.keyboard.press('Escape')
      await expect(page.getByRole('button', { name: '시작일 달력 열기' })).toBeFocused()
    },

    async canDismissDateSheet(original: string) {
      await page.getByRole('button', { name: '조건 변경' }).click()
      const trigger = page.getByRole('button', { name: '시작일 달력 열기' })
      await trigger.click()
      await dialog.getByRole('button', { name: /1월 31일/ }).click()
      await expect(dialog.getByRole('button', { name: '확인' })).toBeInViewport({ ratio: 1 })
      const { x, y, width, height } = (await dialog.boundingBox())!

      await page.mouse.move(x + width / 2, y + 12)
      await page.mouse.down()
      await page.mouse.move(x + width / 2, y + height / 2, { steps: 6 })
      await page.mouse.up()

      await expect(trigger).toBeFocused()
      await expect(page.getByLabel('시작일', { exact: true })).toHaveValue(original)
      await trigger.click()
      await expect(dialog.getByRole('button', { name: /1월 1일/ })).toHaveAttribute('aria-pressed', 'true')
    },

    async canOpenDatePopover(width: number) {
      await page.setViewportSize({ width, height: datePopoverHeight })
      if (width <= widths.tabletMax) await page.getByRole('button', { name: '조건 변경' }).click()
      const start = page.getByRole('button', { name: '시작일 달력 열기' })
      await start.click()

      await expect(dialog).toBeInViewport({ ratio: 0.99 })
      await expect(start).toHaveAttribute('aria-expanded', 'true')
      const trigger = (await start.boundingBox())!
      const popover = (await dialog.boundingBox())!
      expect(popover).toMatchObject({ width: 280, height: 360 })
      const horizontalGap = Math.max(trigger.x - popover.x - popover.width, popover.x - trigger.x - trigger.width)
      const verticalGap = Math.max(trigger.y - popover.y - popover.height, popover.y - trigger.y - trigger.height)
      expect(Math.max(horizontalGap, verticalGap)).toBeCloseTo(8, 0)

      await dialog.getByRole('button', { name: '2025년 1월', exact: true }).click()
      await expect(dialog.getByRole('spinbutton', { name: '연도' })).toBeVisible()
      expect(await dialog.boundingBox()).toEqual(popover)

      const end = page.getByLabel('종료일', { exact: true })
      await end.click({ position: { x: 20, y: 16 } })
      await expect(dialog).toBeHidden()
      await expect(end).toBeFocused()
    },

    async canChangeConditions({ width, height }: Viewport) {
      await page.setViewportSize({ width, height })
      if (width <= widths.tabletMax) await page.getByRole('button', { name: '조건 변경' }).click()
      const periods = page.getByRole('group', { name: '투자 기간' })
      const buttons = periods.getByRole('button')
      await expect(buttons).toHaveText([/^1\s*년$/, /^3\s*년$/, /^5\s*년$/, 'Max'])
      const rows = await buttons.evaluateAll(elements => elements.map(element => element.getBoundingClientRect().top))
      expect(new Set(rows).size).toBe(1)
      await periods.getByRole('button', { name: /^3\s*년$/ }).click()
      await expect(page.getByLabel('시작일', { exact: true })).toHaveValue('2023-01-01')
      for (const name of ['시작일', '종료일']) {
        const label = (await page.getByText(name, { exact: true }).boundingBox())!
        const date = page.getByLabel(name, { exact: true })
        const input = (await date.boundingBox())!
        if (width <= widths.mobileMax) {
          expect(label.y + label.height).toBeLessThan(input.y)
        } else {
          expect(label.x + label.width).toBeLessThan(input.x)
          expect(label.y).toBeGreaterThanOrEqual(input.y)
          expect(label.y + label.height).toBeLessThanOrEqual(input.y + input.height)
        }
        expect(await date.evaluate(input => input.scrollWidth <= input.clientWidth)).toBe(true)
      }
      await fitsScreen()
      await page.getByRole('button', { name: '백테스트 실행' }).click()
      await expect(page.getByRole('region', { name: '실행 조건' })).toContainText('2023.01.01')
      await fitsScreen()
    },
  }
}
