import { expect, type Page } from '@playwright/test'

export function navigate(page: Page) {
  const dialog = page.getByRole('dialog')

  async function fitsScreen() {
    await expect.poll(() => page.evaluate(() =>
      document.documentElement.scrollWidth <= window.innerWidth,
    )).toBe(true)
  }

  return {
    async canReadGuide() {
      const guide = page.getByRole('button', { name: '이용 가이드' })
      await guide.click()
      await expect(dialog).toContainText('레인지바')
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

    async canChangeConditionsAtWidth(width: number) {
      await page.setViewportSize({ width, height: 720 })
      if (width <= 960) await page.getByRole('button', { name: '조건 변경' }).click()
      await page.getByRole('button', { name: /3\s*개월/ }).click()
      await expect(page.getByLabel('시작일', { exact: true })).toHaveValue('2025-10-01')
      await fitsScreen()
      await page.getByRole('button', { name: '백테스트 실행' }).click()
      await expect(page.getByRole('region', { name: '실행 조건' })).toContainText('2025.10.01')
      await fitsScreen()
    },
  }
}
