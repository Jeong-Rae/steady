import { expect, type Locator, type Page } from '@playwright/test'
import { type Viewport, widths } from '@tests/viewports'

export async function expectFitsScreen(page: Page) {
  await expect.poll(() => page.evaluate(() =>
    document.documentElement.scrollWidth <= window.innerWidth,
  )).toBe(true)
}

async function expectOneRow(items: Locator[]) {
  const boxes = await Promise.all(items.map(async item => {
    await expect(item).toBeVisible()
    return (await item.boundingBox())!
  }))
  const first = boxes[0]
  for (const [index, box] of boxes.entries()) {
    if (index === 0) continue
    const previous = boxes[index - 1]
    expect(box.x, items[index].toString()).toBeGreaterThanOrEqual(previous.x + previous.width)
    expect(box.y + box.height / 2, items[index].toString()).toBeCloseTo(first.y + first.height / 2, 0)
  }
}

export function layout(page: Page) {
  return {
    async canKeepChartBounds(viewport: Viewport) {
      await page.setViewportSize(viewport)
      await page.evaluate(() => document.fonts.ready)
      const panel = page.getByRole('region', { name: '차트', exact: true })
      const plot = panel.getByRole('slider')
      await expect(plot).toBeVisible()
      const bounds = await plot.boundingBox()
      const canvas = plot.locator('canvas').first()
      await expect(canvas).toBeVisible()
      const canvasBounds = await canvas.boundingBox()
      async function expectSameBounds() {
        expect(await plot.boundingBox()).toEqual(bounds)
        await expect.poll(() => canvas.boundingBox()).toEqual(canvasBounds)
      }
      for (const name of ['주가', '자산 변화']) {
        await panel.getByRole('radio', { name }).click()
        await expectSameBounds()
      }
      await panel.getByRole('combobox', { name: '차트 모양' }).click()
      await page.getByRole('option', { name: '누적 손익' }).click()
      await expectSameBounds()
      const summary = panel.locator('time').locator('..')
      expect(await summary.evaluate(el => el.scrollHeight <= el.clientHeight)).toBe(true)
    },

    async canSeeResultColumns(viewport: Viewport, tradeColumns: number) {
      await page.setViewportSize(viewport)
      await page.evaluate(() => document.fonts.ready)

      const list = page.getByRole('region', { name: '거래 요약' }).getByRole('list')
      const items = list.getByRole('listitem')
      await expect(items).toHaveCount(3)
      const positions = await items.evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().left))
      expect(new Set(positions).size).toBe(tradeColumns)
      expect(await list.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    },

    async canSeeCurrencyNextToEquity() {
      await page.evaluate(() => document.fonts.ready)
      const panel = page.getByRole('region', { name: '투자 결과 요약' })
      const equity = panel.getByLabel('자산 금액').getByRole('definition')
      const currency = panel.getByRole('radiogroup', { name: '요약 표시 통화' })
      await expectOneRow([equity, currency])
      await expect(currency.getByRole('radio')).toHaveText(['₩', '$'])
      const header = (await panel.getByRole('heading', { name: '투자 결과 요약' }).boundingBox())!
      const control = (await currency.boundingBox())!
      expect(control.y).toBeGreaterThan(header.y + header.height)
      const frame = (await panel.boundingBox())!
      expect(control.x + control.width).toBeLessThanOrEqual(frame.x + frame.width)
      await expectFitsScreen(page)
    },

    async canUseOpenSettingsAndCollapse() {
      const panel = page.getByRole('complementary', { name: '투자 조건' })
      const fields = panel.getByRole('region', { name: '투자 조건 입력' })
      const calculate = panel.getByRole('button', { name: '투자 결과 계산하기' })
      await expect(fields).toBeVisible()
      await panel.getByRole('radio', { name: '매월' }).click()
      await panel.getByLabel('한 번에 넣을 금액').fill('500000')


      await calculate.scrollIntoViewIfNeeded()
      await expect(calculate).toBeInViewport({ ratio: 0.99 })
      expect(await fields.evaluate(el => el.scrollHeight - el.clientHeight)).toBe(0)
      expect(await panel.evaluate(el => el.scrollHeight - el.clientHeight)).toBe(0)
      const collapse = panel.getByRole('button', { name: '투자 조건 접기', expanded: true })
      await expect(collapse.locator('svg')).toBeVisible()
      const size = (await collapse.boundingBox())!
      expect(size.width).toBe(32)
      expect(size.height).toBe(32)
      await collapse.click()
      await expect(fields).toBeHidden()
      await expect(calculate).toBeHidden()
      const expand = panel.getByRole('button', { name: '투자 조건 펼치기', expanded: false })
      await expect(expand.locator('svg')).toBeVisible()
      await expectOneRow([panel.getByRole('heading'), expand])
      await expand.click()
      await expect(panel.getByLabel('한 번에 넣을 금액')).toHaveValue('500,000')
      await expectFitsScreen(page)
    },

    async canScrollToContribution() {
      await page.evaluate(() => document.fonts.ready.then(() => undefined))
      const panel = page.getByRole('complementary', { name: '투자 조건' })
      const calculate = panel.getByRole('button', { name: '투자 결과 계산하기' })
      const monthly = panel.getByRole('radio', { name: '매월' })
      await monthly.scrollIntoViewIfNeeded()
      const height = await panel.evaluate(element => element.clientHeight)
      const buttonOffset = () => calculate.evaluate(element =>
        element.getBoundingClientRect().top - element.closest('aside')!.getBoundingClientRect().top,
      )
      const offset = await buttonOffset()
      await monthly.click()
      const amount = panel.getByLabel('한 번에 넣을 금액')
      const fields = panel.getByRole('region', { name: '투자 조건 입력' })
      await amount.fill('500000')
      await fields.evaluate(el => { el.scrollTop = el.scrollHeight })


      await expect(amount).toBeInViewport({ ratio: 0.99 })
      await expect(calculate).toBeInViewport({ ratio: 0.99 })
      expect(await panel.evaluate(element => element.clientHeight)).toBe(height)
      expect(await buttonOffset()).toBe(offset)
      expect(await fields.evaluate(el => el.scrollTop)).toBeGreaterThan(0)
      expect(await fields.evaluate(el => el.scrollHeight - el.scrollTop - el.clientHeight)).toBeLessThanOrEqual(1)
      const button = (await calculate.boundingBox())!
      const frame = (await panel.boundingBox())!
      const inputs = (await fields.boundingBox())!
      expect(button.y).toBeGreaterThanOrEqual(inputs.y + inputs.height)
      expect(button.y + button.height).toBeLessThan(frame.y + frame.height)
      expect(button.x).toBeGreaterThanOrEqual(frame.x)
      expect(button.x + button.width).toBeLessThanOrEqual(frame.x + frame.width)
      await expect(calculate).toBeEnabled()
      await expectFitsScreen(page)
    },

    async canSeeSettingsLayout(width: number) {
      await page.evaluate(() => document.fonts.ready.then(() => undefined))
      const settings = page.getByRole('complementary', { name: '투자 조건' })
      const heading = settings.getByRole('heading', { name: '투자 조건' })
      const reset = settings.getByRole('button', { name: '투자 조건 초기화' })
      const collapse = settings.getByRole('button', { name: '투자 조건 접기' })
      await expectOneRow(width <= widths.tabletMax ? [heading, reset, collapse] : [heading, reset])

      const buttons = settings.getByRole('group', { name: '투자 기간' }).getByRole('button')
      await expect(buttons).toHaveCount(4)
      await expectOneRow(await buttons.all())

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
      await expectFitsScreen(page)
    },

    async canSeePanelsInOrder(names: string[]) {
      let bottom = 0
      for (const name of names) {
        const panel = page.getByLabel(name, { exact: true })
        await expect(panel).toBeVisible()
        const bounds = (await panel.boundingBox())!
        expect(bounds.y, name).toBeGreaterThanOrEqual(bottom)
        bottom = bounds.y + bounds.height
        if (name === '투자 결과 요약') {
          const metrics = (await panel.getByRole('region', { name: '투자 성과 지표' }).boundingBox())!
          expect(metrics.y + metrics.height).toBeLessThanOrEqual(bottom)
        }
      }
    },

    async canResizeDesktop({ width, height }: Viewport) {
      await page.setViewportSize({ width, height })
      const main = page.getByRole('main')
      const chart = page.getByRole('region', { name: '차트', exact: true })
      const settings = page.getByRole('complementary', { name: '투자 조건' })
      await expect(chart).toBeVisible()
      await expectFitsScreen(page)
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
        const summary = page.getByRole('region', { name: '투자 결과 요약' })
        const panel = (await summary.boundingBox())!
        expect(panel.x).toBeGreaterThanOrEqual(bounds.x + bounds.width)
        expect(panel.y).toBe(bounds.y)
        expect(panel.height).toBeGreaterThan(bounds.height)
        expect(bounds.y).toBe(controls.y)
        expect(bounds.height).toBe(controls.height)
        expect(bounds.width).toBeGreaterThan(width * 0.4)
      }
      await expect.poll(() => chart.evaluate(el => el.scrollHeight - el.clientHeight)).toBe(0)
    },

    async canScrollSummaries(viewport: Viewport) {
      await page.setViewportSize(viewport)
      await page.evaluate(() => document.fonts.ready)
      const results = page.getByRole('region', { name: '투자 성과 지표' })
      for (const value of await results.locator('dd').all()) {
        await expect(value).toHaveCSS('overflow', 'visible')
      }
      for (const body of [results, page.getByRole('region', { name: '거래 통계' })]) {
        await expect(body).toHaveAttribute('data-fog-bottom', '')
        await body.press('End')
        await expect(body).toHaveAttribute('data-fog-top', '')
        await expect(body).not.toHaveAttribute('data-fog-bottom', '')
      }
    },

    async canScrollToSummary({ width, height }: Viewport) {
      await page.setViewportSize({ width, height })
      const summary = page.getByRole('region', { name: '거래 요약' })
      await summary.scrollIntoViewIfNeeded()
      await expect(summary).toBeInViewport({ ratio: 1 })
      await expect(page.getByRole('banner')).toBeInViewport({ ratio: 1 })
    },
  }
}
