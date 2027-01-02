import { defaults, result } from '@tests/backtestFixture'
import { expect, type Page } from '@playwright/test'
import type { InvestmentConditions } from '@/backtest/conditions'
import type { Viewport } from '@tests/viewports'

export function exploreChart(page: Page, requests: InvestmentConditions[]) {
  const equity = page.getByRole('slider', { name: '자산 변화' })
  const expand = page.getByRole('button', { name: '차트 확대' })
  const shape = page.getByRole('combobox', { name: '차트 모양' })
  async function selectMode(name: string) {
    await shape.click()
    await page.getByRole('option', { name, exact: true }).click()
    await expect(shape).toHaveAttribute('title', '차트 모양: ' + name)
  }
  const opening = page.getByText(/시작 10,125,000원/)

  function panelBounds() {
    return page.locator('main > [aria-label]').evaluateAll(panels =>
      panels.map(panel => {
        const { top, height } = panel.getBoundingClientRect()
        return { name: panel.ariaLabel, top, height }
      }),
    )
  }

  return {
    async hasChartLoadFailure() {
      await page.route('**/assets/Chart-*.js', route => route.abort())
      await page.goto('/')
      await expect(page.getByRole('alert').getByRole('heading', { name: '차트를 표시할 수 없어요.' })).toBeVisible()
    },

    async canReloadChart() {
      await expect(page.getByRole('alert').getByRole('strong')).toHaveText('투자 조건이 초기화돼요.')
      await page.unroute('**/assets/Chart-*.js')
      await page.getByRole('button', { name: '새로고침' }).click()
      await expect(equity).toBeVisible()
      await expect(page.getByRole('alert')).toBeHidden()
    },

    async canCompareChartModes(descriptions: Record<string, string>, choice: string) {
      await shape.click()

      const bubble = page.getByRole('tooltip')
      await expect(page.getByRole('listbox')).toBeVisible()
      await expect(bubble).toBeHidden()
      for (const [name, description] of Object.entries(descriptions)) {
        const option = page.getByRole('option', { name, exact: true })
        await expect(option.locator('[data-help]')).toBeHidden()
        await option.hover()
        await expect(bubble).toContainText(description)
        await expect(option).toHaveAccessibleDescription(new RegExp(description))
      }

      await page.getByRole('listbox').hover({ position: { x: 4, y: 20 } })
      await expect(bubble).toBeHidden()
      await page.getByRole('option', { name: choice }).click()
      await expect(bubble).toBeHidden()
      await expect(shape).toHaveAccessibleName('차트 모양: ' + choice)
    },

    async canPreviewChartMode(name: string, description: string, current: string) {
      await shape.tap()
      const option = page.getByRole('option', { name, exact: true })
      await expect(option.locator('[data-help]')).toBeVisible()
      await option.hover()
      await expect(page.getByRole('tooltip')).toBeHidden()
      await option.locator('[data-help]').tap()

      await expect(page.getByRole('tooltip')).toContainText(description)
      await expect(option).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(page.getByRole('tooltip')).toBeHidden()
      await expect(shape).toHaveAccessibleName('차트 모양: ' + current)
    },

    async hasBrowserWithout(feature: 'ReadableStream.asyncIterator' | 'TextDecoderStream') {
      await page.addInitScript(missing => {
        if (missing === 'TextDecoderStream') Object.defineProperty(window, missing, { value: undefined })
        else Reflect.deleteProperty(ReadableStream.prototype, Symbol.asyncIterator)
      }, feature)
    },

    async hasPendingCalculation(viewport: Viewport) {
      await page.setViewportSize(viewport)
      await page.addInitScript(streamTradingDays, result)
      await page.goto('/')
      await expect(page.getByText('투자 결과를 계산하고 있어요.')).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
    },

    async canSeeFirstTradingDay() {
      const pending = await panelBounds()
      await page.evaluate(() => window.dispatchEvent(new Event('first-day')))
      await expect(equity).toBeVisible()
      expect(await panelBounds()).toEqual(pending)
      await expect(page.getByRole('region', { name: '투자 결과 요약' })).toContainText('2025.01.02 기준 자산')
      await expect(page.getByRole('region', { name: '투자 결과 요약' })).toContainText('10,500,000원')
      await expect(page.getByRole('region', { name: '거래 내역' }).getByRole('listitem')).toHaveCount(1)
      await expect(page.getByRole('main')).toHaveAttribute('aria-busy', 'true')
    },

    async canSeeCompletedStream() {
      const partial = await panelBounds()
      await page.evaluate(() => window.dispatchEvent(new Event('finish')))
      await expect(page.getByRole('main')).toHaveAttribute('aria-busy', 'false')
      await expect(page.getByRole('region', { name: '투자 결과 요약' })).toContainText('최종 자산')
      await expect(page.getByRole('region', { name: '투자 결과 요약' })).toContainText('10,375,000원')
      await expect(page.getByRole('region', { name: '거래 내역' }).getByRole('listitem')).toHaveCount(2)
      await expect(page.getByRole('slider')).toHaveAttribute('aria-valuemax', '3')
      expect(await panelBounds()).toEqual(partial)
    },

    async canSeeInterruptedStreamError() {
      await page.route('**/api/backtests/stream', route => route.fulfill({
        body: JSON.stringify({ ...result, start: 0, complete: false }) + '\n',
      }))
      await page.goto('/')
      await expect(page.getByRole('alert')).toContainText('결과를 끝까지 받지 못했어요.')
    },

    async canChooseBaselineInExpandedChart(names: readonly string[]) {
      await expand.click()
      await expect(page.getByRole('button', { name: '차트 축소' })).toBeFocused()
      const expandedShape = page.getByRole('dialog').getByRole('combobox', { name: '차트 모양' })
      await expect(expandedShape).toHaveAccessibleName('차트 모양: 영역')


      await expandedShape.press('Enter')


      const options = page.getByRole('option')
      await expect(options).toHaveCount(names.length)
      for (const [index, name] of names.entries()) {
        await expect(options.nth(index)).toHaveAccessibleName(name)
      }
      await expect(options.nth(1)).toBeFocused()


      await page.keyboard.press('ArrowUp')
      await expect(options.nth(0)).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(shape).toBeFocused()


      await page.keyboard.press('Escape')
      await expect(expand).toBeFocused()
      await expect(shape).toHaveAccessibleName('차트 모양: 누적 손익')
    },

    async canInspectStrategyOnPriceChart(asset: string, profit: string) {
      const header = page.getByRole('region', { name: '종목 정보' })
      const assets = header.getByRole('meter', { name: '자산 범위' })
      const profits = header.getByRole('meter', { name: '매일 손익 범위' })
      await expect(assets).toHaveAttribute('aria-valuetext', asset)
      await page.getByRole('radio', { name: '주가' }).click()
      await expect(profits).toHaveAttribute('aria-valuetext', profit)
      await expect(assets).toHaveAttribute('aria-valuetext', asset)
      await expect(profits).toHaveAttribute('max', '500000')
      await expect(profits).toHaveAttribute('min', '-250000')
    },

    async canInspectSplitPrices(before: string, after: string) {
      await page.getByRole('radio', { name: '주가' }).click()
      const price = page.getByRole('slider', { name: '종가 추이' })
      await price.press('Home')
      await expect(price).toHaveAttribute('aria-valuetext', before)
      await expect(page.getByText('분할 반영 · 50주 단위')).toBeVisible()
      await price.press('End')
      await expect(price).toHaveAttribute('aria-valuetext', after)
    },

    async hasSelectedSecondDay() {
      await expect(page.getByText('매일 손익 0원')).toBeVisible()
      await equity.press('Home')
      await expect(page.getByText('매일 손익 +500,000원')).toBeVisible()
      await equity.press('ArrowRight')
      await expect(equity).toHaveAttribute('aria-valuenow', '1')
    },

    async canChangeModeWithoutLosingDay(mode: string, date: string, profit: string) {
      await selectMode(mode)
      await expect(page.getByRole('region', { name: '차트', exact: true }).getByText(date, { exact: true })).toBeVisible()
      await expect(page.getByText(profit, { exact: true })).toBeVisible()
      await expect(opening).toBeHidden()
      expect(requests).toEqual([defaults])
    },

    async canInspectCumulativeProfit(loss: string, gain: string) {
      await selectMode('누적 손익')
      const panel = page.getByRole('region', { name: '차트', exact: true })
      await expect(panel.getByText(loss)).toBeVisible()
      await expect(panel.getByText('누적 원금 15,000,000원')).toBeVisible()
      await expect(panel.getByText('마감 자산 14,000,000원')).toBeVisible()
      await equity.press('ArrowLeft')
      await expect(panel.getByText(gain + ' (+6.67%)')).toBeVisible()
      await equity.press('ArrowLeft')
      await expect(panel.getByText(gain + ' (+10.00%)')).toBeVisible()
    },

    async hasZoomedEquity() {
      await equity.hover()
      for (let i = 0; i < 10; i++) await page.mouse.wheel(0, -120)
      await equity.hover({ position: { x: 20, y: 40 } })
      await expect(equity).toHaveAttribute('aria-valuenow', '1')
    },

    async canKeepZoomAfterModeChange(mode: string) {
      await selectMode(mode)
      await equity.press('Home')
      await equity.hover({ position: { x: 20, y: 40 } })
      await expect(equity).toHaveAttribute('aria-valuenow', '1')
    },

    async canReturnToZoomedEquity() {
      await page.getByRole('radio', { name: '주가' }).click()
      const price = page.getByRole('slider', { name: '종가 추이' })
      await price.hover({ position: { x: 20, y: 40 } })
      await expect(price).toHaveAttribute('aria-valuenow', '0')
      await page.getByRole('radio', { name: '자산 변화' }).click()
      await equity.hover({ position: { x: 20, y: 40 } })
      await expect(equity).toHaveAttribute('aria-valuenow', '1')
    },

    async hasFirstDayInCandle() {
      await selectMode('캔들')
      await equity.press('Home')
    },

    async canSwitchToPriceInExpandedChart() {
      await expand.click()
      const dialog = page.getByRole('dialog')
      await expect(dialog.getByText('매일 손익 +500,000원')).toBeVisible()
      await expect(dialog.getByRole('meter', { name: '매일 손익 범위' })).toHaveAttribute('aria-valuetext', '+500,000원')
      await dialog.getByRole('radio', { name: '주가' }).click()
      await page.keyboard.press('Escape')
      await expect(expand).toBeFocused()
      await expect(page.getByRole('slider', { name: '종가 추이' })).toBeVisible()
      await page.getByRole('radio', { name: '자산 변화' }).click()
      await expect(shape).toHaveAccessibleName('차트 모양: 캔들')
      await expect(page.getByText('매일 손익 +500,000원')).toBeVisible()
      expect(requests).toEqual([defaults])
    },

    async canRerunWithoutLosingCandle(finalEquity: string) {
      await selectMode('캔들')
      await page.getByRole('button', { name: '투자 결과 계산하기' }).click()
      await expect(page.getByRole('region', { name: '투자 결과 요약' }).getByLabel('자산 금액').getByText(finalEquity)).toBeVisible()
      await expect(shape).toHaveAccessibleName('차트 모양: 캔들')
      expect(requests).toEqual([defaults, defaults])
    },
  }
}

function streamTradingDays(data: typeof result) {
  const fetch = window.fetch
  window.fetch = async (url, options) => {
    if (url !== '/api/backtests/stream') return fetch(url, options)
    const encoder = new TextEncoder()
    return new Response(new ReadableStream({
      start(controller) {
        const first = JSON.stringify({
          ...data, start: 0, complete: false, series: data.series.slice(0, 1), fills: data.fills.slice(0, 1),
          finalEquity: '10500000', cumulativeReturn: 0.05, maxDrawdown: 0,
        })
        window.addEventListener('first-day', () => {
          controller.enqueue(encoder.encode(first.slice(0, 20)))
          controller.enqueue(encoder.encode(first.slice(20) + '\n'))
        }, { once: true })
        window.addEventListener('finish', () => {
          controller.enqueue(encoder.encode(JSON.stringify({
            ...data, start: 1, complete: true, series: data.series.slice(1), fills: data.fills.slice(1),
          }) + '\n'))
          controller.close()
        }, { once: true })
      },
    }))
  }
}
