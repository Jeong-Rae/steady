import { expect, type Page } from '@playwright/test'
import { defaults, type Conditions } from '../../src/backtest/model'

export function exploreChart(page: Page, requests: Conditions[]) {
  const equity = page.getByRole('slider', { name: '자산 추이' })
  const expand = page.getByRole('button', { name: '차트 확대' })
  const shape = page.getByRole('combobox', { name: '차트 모양' })
  async function selectMode(name: string) {
    await shape.click()
    await page.getByRole('option', { name, exact: true }).click()
    await expect(shape).toHaveAttribute('title', '차트 모양: ' + name)
  }
  const opening = page.getByText(/시작 10,125,000원/)

  return {
    async hasSelectedSecondDay() {
      await expect(shape).toHaveAttribute('title', '차트 모양: 영역')
      await expect(page.getByText('일일 손익 0원')).toBeVisible()
      await equity.press('Home')
      await expect(page.getByText('일일 손익 +500,000원')).toBeVisible()
      await equity.press('ArrowRight')
      await expect(equity).toHaveAttribute('aria-valuenow', '1')
    },

    async canChangeModeWithoutLosingDay(mode: string, date: string, profit: string) {
      await selectMode(mode)
      await expect(page.getByText(date, { exact: true })).toBeVisible()
      await expect(page.getByText('일일 손익 ' + profit)).toBeVisible()
      if (mode === '캔들') await expect(opening).toBeVisible()
      else await expect(opening).toBeHidden()
      expect(requests).toEqual([defaults])
    },

    async hasFirstDayInCandle() {
      await selectMode('캔들')
      await equity.press('Home')
    },

    async canSwitchToPriceInExpandedChart() {
      await expand.click()
      const dialog = page.getByRole('dialog')
      await expect(dialog.getByText('일일 손익 +500,000원')).toBeVisible()
      await dialog.getByRole('tab', { name: '주가' }).click()
      await page.keyboard.press('Escape')
      await expect(expand).toBeFocused()
      await expect(page.getByRole('slider', { name: '종가 추이' })).toBeVisible()
      await page.getByRole('tab', { name: '자산 추이' }).click()
      await expect(page.getByText('시작 10,000,000원')).toBeVisible()
      await expect(page.getByText('일일 손익 +500,000원')).toBeVisible()
      expect(requests).toEqual([defaults])
    },

    async canRerunWithoutLosingCandle(finalEquity: string) {
      await selectMode('캔들')
      await page.getByRole('button', { name: '백테스트 실행' }).click()
      await expect(page.locator('.summary dd').filter({ hasText: finalEquity })).toBeVisible()
      await expect(page.getByText(/^시작 [\d,]+원$/)).toBeVisible()
      expect(requests).toEqual([defaults, defaults])
    },
  }
}
