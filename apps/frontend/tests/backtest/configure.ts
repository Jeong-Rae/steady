import { expect, type Page } from '@playwright/test'
import { defaults, result } from '@tests/backtestFixture'
import { defaultHeight, mobile, narrowMobile } from '@tests/viewports'
import type { BacktestApi } from '@tests/backtest/api'

export function configure(page: Page, api: BacktestApi) {
  const cash = page.getByLabel('시작 투자금')
  const short = page.getByRole('spinbutton', { name: '단기 이동평균' })
  const calculate = page.getByRole('button', { name: '투자 결과 계산하기' })
  const summary = page.getByRole('region', { name: '투자 결과 요약' })
  const start = page.getByLabel('시작일', { exact: true })
  const end = page.getByLabel('종료일', { exact: true })
  const error = page.getByRole('alert')

  function replyWarmup(availableDays: number, earliestStart: string) {
    const respond = api.holdNext()
    respond({
      status: 422,
      contentType: 'application/problem+json',
      body: JSON.stringify({
        code: 'INSUFFICIENT_WARMUP', action: 'DELAY_START',
        detail: '장기 이동평균을 계산하려면 시작일 전 주가 기록이 더 필요해요.',
        suggestion: '시작일을 늦춰 주세요.',
        warmup: { availableDays, earliestStart },
      }),
    })
  }

  async function expectPanelsWithoutData() {
    for (const name of ['차트', '거래 내역', '거래 요약', '투자 결과 요약']) {
      await expect(page.getByRole('heading', { name, exact: true })).toBeVisible()
    }
    await expect(summary.getByLabel('자산 금액').getByRole('definition')).toHaveText('-')
    await expect(page.getByRole('radiogroup', { name: '거래 구분' })).toBeVisible()
  }

  async function setDates(from: string, to: string) {
    await start.fill(from)
    await end.fill(to)
    await end.blur()
  }

  return {
    async canCalculateWithWeeklyContributions(amount: number, profit: string) {
      await page.getByRole('radio', { name: '매주' }).click()
      await cash.clear()
      await expect(cash).toHaveAttribute('placeholder', '0')
      await expect(calculate).toBeDisabled()
      await page.getByLabel('한 번에 넣을 금액').fill(String(amount))
      api.replyNext({
        ...result, fills: [], finalEquity: '205000', cumulativeReturn: 0.025, maxDrawdown: 0,
        series: [
          { ...result.series[0], equity: '100000', cash: '100000', totalContributed: '100000' },
          { ...result.series[1], equity: '205000', cash: '100000', totalContributed: '200000' },
        ],
      })
      await calculate.click()


      await expect.poll(() => api.requests.at(-1)).toEqual({
        ...defaults, initialCash: 0, recurringContribution: { frequency: 'WEEKLY', amount },
      })
      await expect(summary).toContainText(profit)
      await expect(summary).toContainText('누적 원금200,000원')
      await expect(page.getByRole('heading', { name: '누적 원금과 비교' })).toBeVisible()
      const breakdown = summary.getByLabel('누적 원금 구성')
      await expect(breakdown).toContainText('시작 투자금0원')
      await expect(breakdown).toContainText('추가 납입금200,000원')
      const total = (await summary.getByText('누적 원금', { exact: true }).boundingBox())!
      const amountBox = (await summary.getByText('누적 원금', { exact: true }).locator('..').getByRole('definition').boundingBox())!
      for (const label of ['시작 투자금', '추가 납입금']) {
        const part = breakdown.getByText(label, { exact: true })
        const box = (await part.boundingBox())!
        expect(box.x).toBeGreaterThan(total.x)
        expect(box.y).toBeGreaterThanOrEqual(total.y + total.height)
        const value = (await part.locator('..').getByRole('definition').boundingBox())!
        expect(value.x + value.width).toBeCloseTo(amountBox.x + amountBox.width, 0)
      }
      await expect(page.getByRole('slider', { name: '자산 변화' })).toHaveAttribute('aria-valuetext', /매일 손익 .*5,000원/)
    },

    async canStopContributions() {
      await page.getByLabel('투자 전략').click()
      await page.getByRole('option', { name: '매수 후 보유' }).click()
      await page.getByRole('radio', { name: '매일' }).click()
      await page.getByLabel('한 번에 넣을 금액').fill('1000')
      await page.getByRole('radio', { name: '없음', exact: true }).click()
      await calculate.click()


      await expect(page.getByLabel('한 번에 넣을 금액')).toBeHidden()
      await expect.poll(() => api.requests.at(-1)).toEqual({
        symbol: defaults.symbol, start: defaults.start, end: defaults.end,
        initialCash: defaults.initialCash, strategy: 'BUY_AND_HOLD',
      })
    },

    async canAdjustPeriodsAtWidth(width: number) {
      await page.setViewportSize({ width, height: defaultHeight })
      await page.getByRole('button', { name: '투자 조건 펼치기' }).click()
      await short.fill('2')
      const group = page.getByRole('group', { name: '단기 이동평균 기간 조절' })
      const decrease = group.getByRole('button', { name: '단기 이동평균 하루 줄이기' })
      await decrease.click()
      await expect(short).toHaveValue('1')
      await expect(decrease).toBeDisabled()
      await short.fill('19')
      await group.getByRole('button', { name: '단기 이동평균 하루 늘리기' }).click()
      await expect(short).toHaveValue('20')
      await expect(error).toBeVisible()
      await expect(calculate).toBeDisabled()
      await start.fill('2025-07-01')
      await page.getByRole('button', { name: /^1\s*년$/ }).click()
      await expect(start).toHaveValue('2025-01-01')
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    },

    async canSearchInstrumentAtWidth(width: number, query: string, selection: string) {
      await page.setViewportSize({ width, height: defaultHeight })
      const header = page.getByRole('region', { name: '종목 정보' })
      await expect(header).not.toContainText('2025.01.01')
      await expect(header).not.toContainText('이동평균선 교차')
      await header.getByText('005930', { exact: true }).click()
      await page.getByRole('combobox', { name: '기업명 또는 종목 코드 검색' }).fill(query)
      await expect(page.getByRole('option')).toHaveCount(1)
      const respond = api.holdNext()
      await page.keyboard.press('Enter')

      const selected = header.getByRole('button', { name: '종목 선택 ' + selection })
      await expect(selected).toBeFocused()
      await expect.poll(() => selected.locator('img').evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
      await expect.poll(() => api.requests).toEqual([defaults, { ...defaults, symbol: 'AAPL', initialCash: 10_000 }])
      await expect(summary).not.toContainText('10,375,000원')
      respond({ json: { ...result, currency: 'USD', finalEquity: '10375' } })
      await expect(summary).toContainText('10,375달러')
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    },

    async canCalculateTenYears({ symbol, name, from, to, finalEquity }: {
      symbol: string; name: string; from: string; to: string; finalEquity: string
    }) {
      const header = page.getByRole('region', { name: '종목 정보' })
      await header.getByRole('button', { name: '종목 선택 삼성전자 005930' }).click()
      const search = page.getByRole('combobox', { name: '기업명 또는 종목 코드 검색' })
      await search.fill(symbol.toLowerCase())
      await expect(page.getByRole('option')).toHaveCount(1)
      await page.getByRole('option', { name }).click()
      await expect(header.getByRole('button', { name: '종목 선택 ' + name })).toBeVisible()
      const automatic = { ...defaults, symbol, initialCash: 10_000 }
      await expect.poll(() => api.requests).toEqual([defaults, automatic])
      await page.getByRole('combobox', { name: '투자 전략' }).click()
      await page.getByRole('option', { name: '매수 후 보유' }).click()
      await page.getByRole('button', { name: '최대', exact: true }).click()
      await expect(start).toHaveValue(from)
      await expect(end).toHaveValue(to)

      const tradingDay = {
        candle: { date: from, open: '29.38', high: '29.5', low: '29.05', close: '29.19' },
        equity: finalEquity,
      }
      api.replyNext({
        ...result,
        currency: 'USD',
        finalEquity,
        series: [tradingDay],
        fills: [{ date: from, side: 'BUY', quantity: 1, price: '29.38' }],
      })
      await calculate.click()
      await expect.poll(() => api.requests).toEqual([defaults, automatic, {
        symbol, strategy: 'BUY_AND_HOLD', start: from, end: to, initialCash: 10_000,
      }])
      await expect(page.getByRole('region', { name: '종목 정보' })).toContainText(name)
      await expect(cash).toHaveValue('10,000')
      await expect(summary).toContainText(Number(finalEquity).toLocaleString('ko-KR') + '달러')
      await expect(page.getByRole('region', { name: '거래 내역' })).toContainText('29.38달러')
      await expect(page.getByRole('slider', { name: '자산 변화' })).toHaveAttribute('aria-valuetext', /달러/)
    },

    async cannotCalculateSelectedInstrument(name: string) {
      const header = page.getByRole('region', { name: '종목 정보' })
      await header.getByRole('button', { name: /종목 선택/ }).click()
      await page.getByRole('option', { name }).click()

      await expect(header.getByRole('button', { name: '종목 선택 ' + name })).toBeFocused()
      await expect(header).toContainText('다시 계산하기 전까지 삼성전자 결과를 보여 드려요.')
      await expect(calculate).toBeDisabled()
      expect(api.requests).toEqual([defaults])
    },

    async hasInvalidPeriods(shortDays: number) {
      await short.fill(String(shortDays))
      await expect(calculate).toBeDisabled()
    },

    async cannotCalculateWithMovingAveragePeriod(field: string, days: string, message: string) {
      const period = page.getByRole('spinbutton', { name: field })
      await period.fill(days)
      await expect(period).toHaveAccessibleDescription(message)
      await expect(error).toHaveText(message)
      await expect(calculate).toBeDisabled()
      expect(api.requests).toEqual([defaults])
    },

    async canSwitchToBuyAndHold(initialCash: number) {
      await cash.fill(String(initialCash))
      await page.getByLabel('투자 전략').click()
      await page.getByRole('option', { name: '매수 후 보유' }).click()
      await expect(short).toBeHidden()
      expect(api.requests).toEqual([defaults])

      await calculate.click()
      const amount = initialCash.toLocaleString('ko-KR')
      await expect(cash).toHaveValue(amount)
      await expect.poll(() => api.requests).toEqual([defaults, {
        symbol: '005930', strategy: 'BUY_AND_HOLD', initialCash,
        start: '2025-01-01', end: '2025-12-31',
      }])
    },

    async hasRunWithCash(amount: number) {
      await short.fill('10')
      await cash.fill(String(amount))
      await calculate.click()
      await expect.poll(() => api.requests).toEqual([defaults, { ...defaults, shortPeriod: 10, initialCash: amount }])
      await expect(summary).toContainText('+' + (Number(result.finalEquity) - amount).toLocaleString('ko-KR') + '원')
    },

    async canResetWithoutRerunning(lastCash: number) {
      await page.getByRole('button', { name: '투자 조건 초기화' }).click()
      await expect(short).toHaveValue('5')
      await expect(cash).toHaveValue('10,000,000')
      await expect(summary).toContainText('+' + (Number(result.finalEquity) - lastCash).toLocaleString('ko-KR') + '원')
      expect(api.requests).toHaveLength(2)
    },

    async canCalculateInDollars(limit: number) {
      const settings = page.getByRole('complementary', { name: '투자 조건' })
      await settings.getByRole('radio', { name: '달러' }).click()
      await expect(settings).toContainText('최대 10만 달러')
      await cash.fill(String(limit))
      await cash.fill(String(limit + 1))
      await expect(cash).toHaveValue(String(limit))
      api.replyNext({
        ...result, currency: 'USD', finalEquity: '101000',
        closingRate: { date: '2025-01-07', wonPerDollar: 1439.5 },
      })
      await calculate.click()
      await expect.poll(() => api.requests).toEqual([defaults, { ...defaults, currency: 'USD', initialCash: limit }])
      await expect(cash).toHaveValue(limit.toLocaleString('ko-KR'))
      await expect(summary).toContainText('101,000달러')
      await expect(summary).toContainText('+1,000달러')
      await settings.getByRole('radio', { name: '원', exact: true }).click()
      await expect(summary).toContainText('145,389,500원')
      await expect(summary).toContainText('+1,439,500원')
      await expect(cash).toHaveValue('10,000,000')
      expect(api.requests).toHaveLength(2)
    },

    async cannotExceedCashLimit(limit: number) {
      await cash.fill('')
      await expect(calculate).toBeDisabled()
      await cash.fill('1')
      await expect(calculate).toBeEnabled()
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
      await calculate.click()
      await expect(page.getByRole('button', { name: '계산 중…' })).toBeDisabled()
      await expect(cash).toHaveValue(submitted.toLocaleString('ko-KR'))
      await cash.fill(String(draft))
      respond({ json: { ...result, finalEquity: String(finalEquity) } })

      await expect(summary).toContainText(finalEquity.toLocaleString('ko-KR') + '원')
      await expect(summary).toContainText(profit)
      await expect(cash).toHaveValue(String(draft))
      expect(api.requests).toEqual([defaults, { ...defaults, initialCash: submitted }])
    },

    async cannotCalculateForDates(from: string, to: string, message: string, invalidFields: readonly ('start' | 'end')[]) {
      await setDates(from, to)
      await expect(error).toContainText(message)
      await expect(calculate).toBeDisabled()
      for (const key of ['start', 'end'] as const) {
        const input = key === 'start' ? start : end
        const invalid = invalidFields.includes(key)
        await expect(input).toHaveAttribute('aria-invalid', String(invalid))
        if (invalid) await expect(input).toHaveAccessibleDescription(new RegExp(message))
        else await expect(input).not.toHaveAttribute('aria-describedby', 'period-error')
      }
      if (!to) await expect(page.getByRole('button', { name: /^3\s*년$/ })).toBeDisabled()
      expect(api.requests).toEqual([defaults])
    },

    async canPickStartOnEndDate(digits: string, date: string) {
      await end.fill(digits)
      await page.getByRole('button', { name: '시작일 달력 열기' }).click()
      const calendar = page.getByRole('dialog', { name: '시작일 선택' })
      await expect(calendar.getByRole('button', { name: /1월 3일/ })).toBeDisabled()
      await calendar.getByRole('button', { name: /1월 2일/ }).click()

      await expect(start).toHaveValue(defaults.start)
      await calendar.getByRole('button', { name: '확인' }).click()
      await expect(start).toHaveValue(date)
      await expect(end).toHaveValue(date)
    },

    async canPickSameDay(digits: string, date: string) {
      await start.fill(digits)
      await page.getByRole('button', { name: '종료일 달력 열기' }).click()
      const calendar = page.getByRole('dialog', { name: '종료일 선택' })
      await expect(calendar.getByRole('button', { name: /12월 29일/ })).toBeDisabled()
      await calendar.getByRole('button', { name: /12월 30일/ }).click()

      await expect(end).toHaveValue(defaults.end)
      await calendar.getByRole('button', { name: '확인' }).click()
      await expect(start).toHaveValue(date)
      await expect(end).toHaveValue(date)
      await calculate.click()
      await expect.poll(() => api.requests).toEqual([defaults, { ...defaults, start: date, end: date }])
    },

    async canPickStartAtWidth(width: number, year: number, month: number, day: number, expected: string) {
      await page.setViewportSize({ width, height: defaultHeight })
      await page.getByRole('button', { name: '투자 조건 펼치기' }).click()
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

      await expect(start).toHaveValue(defaults.start)
      await calendar.getByRole('button', { name: '확인' }).click()
      await expect(start).toHaveValue(expected)
      await expect(end).toHaveValue(defaults.end)
      expect(api.requests).toEqual([defaults])
      await calculate.click()
      await expect.poll(() => api.requests).toEqual([defaults, { ...defaults, start: expected }])
    },

    async canCalculateForDates(from: string, to: string) {
      await setDates(from, to)
      await expect(error).toHaveCount(0)
      await expect(start).toHaveAttribute('aria-invalid', 'false')
      await calculate.click()
      await expect.poll(() => api.requests).toEqual([defaults, { ...defaults, start: from, end: to }])
    },

    async hasFailure(status: number, action: string, code: string, suggestion: string) {
      await page.setViewportSize(mobile)
      const respond = api.holdNext()
      respond({
        status,
        contentType: 'application/problem+json',
        body: JSON.stringify({ code, action, detail: '입력 조건을 확인하세요.', suggestion }),
      })
      await page.goto('/')
      await expect(error).toContainText(suggestion)
    },

    async hasWarmupFailure({ from, to, earliestStart, dateLabel }: { from: string; to: string; earliestStart: string; dateLabel: string }) {
      await page.setViewportSize(mobile)
      await page.getByRole('button', { name: '투자 조건 펼치기' }).click()
      await page.getByRole('button', { name: '최대', exact: true }).click()
      replyWarmup(0, earliestStart)
      await calculate.click()
      await expect(error.getByRole('strong')).toHaveText([dateLabel, '매수 후 보유'])
      await expect(error.getByRole('button')).toHaveText(['시작일 수정', '투자 전략 변경'])
      await expect(error).toContainText('시작일을 그대로 두려면 매수 후 보유 전략을 선택해 주세요.')
      await expect(error).toContainText('시작일 전 주가 기록은 0거래일분이에요. 최소 20거래일분이 필요해요.')
      await expect.poll(() => api.requests).toEqual([defaults, { ...defaults, start: from, end: to }])
    },

    async hasWarmupChoices(availableDays: number, earliestStart: string, dateLabel: string) {
      await page.setViewportSize(narrowMobile)
      replyWarmup(availableDays, earliestStart)
      await page.goto('/')
      await expect(error.locator('p')).toHaveText([
        `시작일 전 주가 기록은 ${availableDays}거래일분이에요. 최소 20거래일분이 필요해요.`,
        `20일 이동평균을 유지하려면 ${dateLabel}부터 시작할 수 있어요.`,
        `시작일을 그대로 두려면 장기 이동평균을 ${availableDays}일 이하로 줄여 주세요.`,
      ])
      await expect(error.getByRole('strong')).toHaveText([dateLabel, availableDays + '일 이하'])
      await expect(error.getByRole('button')).toHaveText(['시작일 수정', '장기 이동평균 수정'])
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(narrowMobile.width)
    },

    async canKeepEditedPeriod(days: number) {
      await page.getByRole('button', { name: '투자 조건 펼치기' }).click()
      const long = page.getByLabel('장기 이동평균', { exact: true })
      await long.fill(String(days))
      await error.getByRole('button', { name: '장기 이동평균 수정' }).click()

      await expect(long).toBeFocused()
      await expect(long).toHaveValue(String(days))
      expect(api.requests).toEqual([defaults])
    },

    async canShortenLongPeriod(days: number, unchangedStart: string) {
      await error.getByRole('button', { name: '장기 이동평균 수정' }).click()

      const long = page.getByLabel('장기 이동평균', { exact: true })
      await expect(long).toBeFocused()
      await expect(long).toHaveValue(String(days))
      await expect(start).toHaveValue(unchangedStart)
      expect(api.requests).toEqual([defaults])

      await calculate.click()

      await expect(summary).toContainText('10,375,000원')
      await expect(error).toBeHidden()
      expect(api.requests).toEqual([defaults, { ...defaults, longPeriod: days }])
    },

    async canKeepMaxDates(from: string, to: string) {
      await error.getByRole('button', { name: '투자 전략 변경' }).click()
      const strategy = page.getByLabel('투자 전략')
      await expect(strategy).toBeFocused()
      await strategy.click()
      await page.getByRole('option', { name: '매수 후 보유' }).click()
      await expect(start).toHaveValue(from)
      await expect(end).toHaveValue(to)
      await calculate.click()
      await expect(error).toBeHidden()
      await expect(summary).toContainText('10,375,000원')
      expect(api.requests.at(-1)).toEqual({
        symbol: '005930', strategy: 'BUY_AND_HOLD', initialCash: 10_000_000, start: from, end: to,
      })
    },

    async canApplyEarliestStart(date: string, unchangedEnd: string) {
      await error.getByRole('button', { name: '시작일 수정' }).click()
      await expect(start).toBeFocused()
      await expect(start).toHaveValue(date)
      await expect(end).toHaveValue(unchangedEnd)
      expect(api.requests).toHaveLength(2)
      await calculate.click()
      await expect(summary).toContainText('10,375,000원')
      await expect(error).toBeHidden()
      await expect.poll(() => api.requests.at(-1)).toEqual({ ...defaults, start: date, end: unchangedEnd })
    },

    async canCorrectCash(amount: number) {
      await error.getByRole('button', { name: '시작 투자금 수정' }).click()
      await expect(cash).toBeFocused()
      await cash.fill(String(amount))
      await calculate.click()
      await expect(summary).toContainText('10,375,000원')
      await expect(error).toBeHidden()
      expect(api.requests).toEqual([defaults, { ...defaults, initialCash: amount }])
    },

    async hasInstrumentNotice(response: { status: number } | { json: [] }, title: string) {
      await page.route('**/api/backtests/instruments', route => route.fulfill(response), { times: 1 })
      await page.goto('/')
      await expect(error.getByRole('heading', { name: title })).toBeVisible()
      expect(api.requests).toEqual([])
    },

    async canReloadInstruments() {
      await error.getByRole('button', { name: '종목 다시 불러오기' }).click()
      await expect(summary).toContainText('10,375,000원')
      await expect(error).toBeHidden()
      expect(api.requests).toEqual([defaults])
    },

    async canRetryAfterFailure(status: number) {
      const respond = api.holdNext()
      await page.goto('/')
      const main = page.getByRole('main')
      await expect(page.getByText('투자 결과를 계산하고 있어요.')).toBeVisible()
      await expect(main).toHaveAttribute('aria-busy', 'true')
      await expectPanelsWithoutData()
      await page.getByRole('radio', { name: '주가' }).click()
      respond({ status })
      await expect(error.getByRole('heading', { name: '투자 결과를 받지 못했어요.' })).toBeVisible()
      await page.getByRole('radio', { name: '매도', exact: true }).click()
      await expect(page.getByRole('region', { name: '거래 내역' })).toContainText('투자 결과를 받으면 거래 내역을 볼 수 있어요.')
      await expectPanelsWithoutData()
      await page.getByRole('button', { name: '다시 시도' }).click()
      await expect(page.getByRole('slider', { name: '종가 추이' })).toBeVisible()
      await expect(page.getByRole('region', { name: '거래 내역' }).getByRole('listitem')).toHaveCount(1)
      await expect(page.getByRole('region', { name: '거래 요약' })).toContainText('4거래일 중 변동 없음 1일')
      await expect(summary).toContainText('10,375,000원')
      await expect(main).toHaveAttribute('aria-busy', 'false')
      await expect(error).toBeHidden()
      expect(api.requests).toEqual([defaults, defaults])
    },
  }
}
