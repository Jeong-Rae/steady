import { expect, type Page } from '@playwright/test'
import { defaults } from '../../src/backtest/conditions'
import { result } from '../backtestFixture'
import type { BacktestApi } from './api'

export function configure(page: Page, api: BacktestApi) {
  const cash = page.getByLabel('초기 투자금')
  const short = page.getByRole('spinbutton', { name: '단기 이동평균' })
  const run = page.getByRole('button', { name: '백테스트 실행' })
  const criteria = page.getByRole('region', { name: '실행 조건' })
  const summary = page.getByRole('region', { name: '평가가치' })
  const start = page.getByLabel('시작일', { exact: true })
  const end = page.getByLabel('종료일', { exact: true })
  const error = page.getByRole('alert')

  async function expectPanelsWithoutData() {
    await expect(criteria).toContainText('10,000,000원')
    for (const name of ['차트', '거래 내역', '거래 요약', '평가가치']) {
      await expect(page.getByRole('heading', { name, exact: true })).toBeVisible()
    }
    await expect(summary.locator('dd')).toHaveText(['-', '-', '-', '-'])
    await expect(page.getByRole('tablist', { name: '거래 구분' })).toBeVisible()
  }

  async function setDates(from: string, to: string) {
    await start.fill(from)
    await end.fill(to)
    await end.blur()
  }

  return {
    async canAdjustPeriodsAtWidth(width: number) {
      await page.setViewportSize({ width, height: 720 })
      await page.getByRole('button', { name: '조건 변경' }).click()
      await short.fill('2')
      const decrease = page.getByRole('button', { name: '단기 이동평균 하루 줄이기' })
      await decrease.click()
      await expect(short).toHaveValue('1')
      await expect(decrease).toBeDisabled()
      await short.fill('19')
      await page.getByRole('button', { name: '단기 이동평균 하루 늘리기' }).click()
      await expect(short).toHaveValue('20')
      await expect(error).toBeVisible()
      await expect(run).toBeDisabled()
      await page.getByRole('button', { name: /6\s*개월/ }).click()
      await expect(start).toHaveValue('2025-07-01')
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    },

    async hasInvalidPeriods(shortDays: number) {
      await short.fill(String(shortDays))
      await expect(run).toBeDisabled()
    },

    async cannotRunWithMovingAveragePeriod(field: string, days: string, message: string) {
      const period = page.getByRole('spinbutton', { name: field })
      await period.fill(days)
      await expect(period).toHaveAccessibleDescription(message)
      await expect(error).toHaveText(message)
      await expect(run).toBeDisabled()
      expect(api.requests).toEqual([defaults])
    },

    async canSwitchToBuyAndHold(initialCash: number) {
      await cash.fill(String(initialCash))
      await expect(criteria).toContainText('10,000,000원')
      await page.getByLabel('투자 전략').click()
      await page.getByRole('option', { name: '매수 후 보유' }).click()
      await expect(short).toBeHidden()
      expect(api.requests).toEqual([defaults])

      await run.click()
      const amount = initialCash.toLocaleString('ko-KR')
      await expect(criteria).toContainText('매수 후 보유')
      await expect(criteria).toContainText(amount + '원')
      await expect(cash).toHaveValue(amount)
      await expect.poll(() => api.requests).toEqual([defaults, {
        symbol: '005930', strategy: 'BUY_AND_HOLD', initialCash,
        start: '2025-01-01', end: '2025-12-31',
      }])
    },

    async hasRunWithCash(amount: number) {
      await short.fill('10')
      await cash.fill(String(amount))
      await run.click()
      await expect(criteria).toContainText(amount.toLocaleString('ko-KR') + '원')
    },

    async canResetWithoutRerunning(lastCash: number) {
      await page.getByRole('button', { name: '설정 초기화' }).click()
      await expect(short).toHaveValue('5')
      await expect(cash).toHaveValue('10,000,000')
      await expect(criteria).toContainText('10일 / 20일')
      await expect(criteria).toContainText(lastCash.toLocaleString('ko-KR') + '원')
      expect(api.requests).toHaveLength(2)
    },

    async cannotExceedCashLimit(limit: number) {
      await cash.fill('')
      await expect(run).toBeDisabled()
      await cash.fill('1')
      await expect(run).toBeEnabled()
      await cash.fill(String(limit + 1))
      await expect(cash).toHaveValue('1')
      await cash.fill(limit.toLocaleString('ko-KR'))
      await cash.press('End')
      await cash.press('9')
      await expect(cash).toHaveValue(String(limit))
      expect(api.requests).toEqual([defaults])
    },

    async canEditWhileRunning({ submitted, draft, finalEquity, profit }: {
      submitted: number, draft: number, finalEquity: number, profit: string
    }) {
      const respond = api.holdNext()
      await cash.fill(String(submitted))
      await run.click()
      await expect(page.getByRole('button', { name: '계산 중…' })).toBeDisabled()
      await expect(cash).toHaveValue(submitted.toLocaleString('ko-KR'))
      await cash.fill(String(draft))
      respond({ json: { ...result, finalEquity: String(finalEquity) } })

      await expect(summary).toContainText(finalEquity.toLocaleString('ko-KR') + '원')
      await expect(summary).toContainText(profit)
      await expect(criteria).toContainText(submitted.toLocaleString('ko-KR') + '원')
      await expect(cash).toHaveValue(String(draft))
      expect(api.requests).toEqual([defaults, { ...defaults, initialCash: submitted }])
    },

    async cannotRunForDates(from: string, to: string, message: string) {
      await setDates(from, to)
      await expect(error).toContainText(message)
      await expect(run).toBeDisabled()
      const invalidDate = page.locator('input[aria-invalid=true]').first()
      await expect(invalidDate).toHaveAccessibleDescription(new RegExp(message))
      if (!to) await expect(page.getByRole('button', { name: /3\s*개월/ })).toBeDisabled()
      expect(api.requests).toEqual([defaults])
    },

    async canPickSameDay(digits: string, date: string) {
      await start.fill(digits)
      await page.getByRole('button', { name: '종료일 달력 열기' }).click()
      const calendar = page.getByRole('dialog', { name: '종료일 선택' })
      await expect(calendar.getByRole('button', { name: /12월 29일/ })).toBeDisabled()
      await calendar.getByRole('button', { name: /12월 30일/ }).click()

      await expect(calendar).toHaveAccessibleDescription('선택된 기간 2025년 12월 30일 – 2025년 12월 30일')
      await expect(end).toHaveValue(defaults.end)
      await calendar.getByRole('button', { name: '확인' }).click()
      await expect(start).toHaveValue(date)
      await expect(end).toHaveValue(date)
      await run.click()
      await expect.poll(() => api.requests).toEqual([defaults, { ...defaults, start: date, end: date }])
    },

    async canPickStartAtWidth(width: number, year: number, month: number, day: number, expected: string) {
      await page.setViewportSize({ width, height: 720 })
      await page.getByRole('button', { name: '조건 변경' }).click()
      await page.getByRole('button', { name: '시작일 달력 열기' }).click()
      const calendar = page.getByRole('dialog', { name: '시작일 선택' })
      await expect(calendar).toBeInViewport({ ratio: 0.99 })
      await calendar.getByRole('button', { name: '2025년 1월', exact: true }).click()
      const years = calendar.getByRole('spinbutton', { name: '연도' })
      await years.hover()
      const height = await years.getByText(year + '년').evaluate(item => item.clientHeight)
      await page.mouse.wheel(0, (year - 2025) * height)
      await expect(years).toHaveAttribute('aria-valuenow', String(year))
      await calendar.getByRole('spinbutton', { name: '월' }).getByText(month + '월', { exact: true }).click()
      await calendar.getByRole('button', { name: `${year}년 ${month}월`, exact: true }).click()
      await calendar.getByRole('button', { name: new RegExp(`^${year}년 ${month}월 ${day}일`) }).click()

      await expect(calendar).toHaveAccessibleDescription(`선택된 기간 ${year}년 ${month}월 ${day}일 – 2025년 12월 31일`)
      await expect(start).toHaveValue(defaults.start)
      await calendar.getByRole('button', { name: '확인' }).click()
      await expect(start).toHaveValue(expected)
      await expect(end).toHaveValue(defaults.end)
      expect(api.requests).toEqual([defaults])
      await run.click()
      await expect.poll(() => api.requests).toEqual([defaults, { ...defaults, start: expected }])
    },

    async canRunForDates(from: string, to: string) {
      await setDates(from, to)
      await expect(error).toHaveCount(0)
      await expect(start).toHaveAttribute('aria-invalid', 'false')
      await run.click()
      await expect(criteria).toContainText(from.replaceAll('-', '.') + ' ~ ' + to.replaceAll('-', '.'))
      await expect.poll(() => api.requests).toEqual([defaults, { ...defaults, start: from, end: to }])
    },

    async hasFailure(status: number, action: string, code: string, suggestion: string) {
      await page.setViewportSize({ width: 390, height: 720 })
      const respond = api.holdNext()
      respond({
        status,
        contentType: 'application/problem+json',
        body: JSON.stringify({ code, action, detail: '입력 조건을 확인하세요.', suggestion }),
      })
      await page.goto('/')
      await expect(error).toContainText(suggestion)
    },

    async canCorrectStart(button: string, date: string) {
      await expect(error.getByRole('button', { name: '다시 시도' })).toHaveCount(0)
      await error.getByRole('button', { name: button }).click()
      await expect(start).toBeFocused()
      await expect(start).toHaveValue(defaults.start)
      await start.fill(date)
      await run.click()
      await expect(summary).toContainText('10,375,000원')
      await expect(error).toBeHidden()
      expect(api.requests).toEqual([defaults, { ...defaults, start: date }])
    },

    async canCorrectCash(amount: number) {
      await error.getByRole('button', { name: '초기 투자금 수정' }).click()
      await expect(cash).toBeFocused()
      await cash.fill(String(amount))
      await run.click()
      await expect(summary).toContainText('10,375,000원')
      await expect(error).toBeHidden()
      expect(api.requests).toEqual([defaults, { ...defaults, initialCash: amount }])
    },

    async canRetryAfterFailure(status: number) {
      const respond = api.holdNext()
      await page.goto('/')
      const main = page.getByRole('main')
      await expect(page.getByText('백테스트 결과를 계산하고 있어요.')).toBeVisible()
      await expect(main).toHaveAttribute('aria-busy', 'true')
      await expectPanelsWithoutData()
      await page.getByRole('tab', { name: '주가' }).click()
      respond({ status })
      await expect(error).toBeVisible()
      await expectPanelsWithoutData()
      await page.getByRole('button', { name: '다시 시도' }).click()
      await expect(page.getByRole('slider', { name: '종가 추이' })).toBeVisible()
      await expect(summary).toContainText('10,375,000원')
      await expect(main).toHaveAttribute('aria-busy', 'false')
      await expect(error).toBeHidden()
      expect(api.requests).toEqual([defaults, defaults])
    },
  }
}
