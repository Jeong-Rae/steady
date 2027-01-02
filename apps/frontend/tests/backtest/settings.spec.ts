import { widths } from '@tests/viewports'
import { test } from '@tests/backtest/investor'

test('이동평균 기간이 잘못돼도 매수 후 보유로 바꾸면 해당 전략의 조건만 보낸다', async ({ investor }) => {
  await investor.hasResult()
  await investor.hasInvalidPeriods(20)


  await investor.canSwitchToBuyAndHold(5_000_000)
})

for (const [field, days, reason] of [
  ['단기 이동평균', '', '기간을 비우면'],
  ['장기 이동평균', '', '기간을 비우면'],
  ['단기 이동평균', '-1', '기간에 음수를 입력하면'],
  ['장기 이동평균', '20.5', '기간에 소수를 입력하면'],
]) {
  test(`${field} ${reason} 오류를 안내하고 계산을 막는다`, async ({ investor }) => {
    await investor.hasResult()

    await investor.cannotCalculateWithMovingAveragePeriod(field, days, '이동평균 기간을 1일 이상의 정수로 입력해 주세요.')
  })
}

test('설정을 초기화해도 재계산 없이 직전 결과를 유지한다', async ({ investor }) => {
  await investor.hasResult()
  await investor.hasRunWithCash(5_000_000)


  await investor.canResetWithoutRerunning(5_000_000)
})

test('국내 종목도 최대 10만 달러까지 달러로 투자한다', async ({ investor }) => {
  await investor.hasResult()

  await investor.canCalculateInDollars(100_000)
})

test('투자금이 상한을 넘으면 직전 값을 유지한다', async ({ investor }) => {
  await investor.hasResult()


  await investor.cannotExceedCashLimit(100_000_000)
})

test('응답을 기다리며 투자금을 수정해도 제출 당시 금액으로 손익을 표시한다', async ({ investor }) => {
  await investor.hasResult()


  await investor.canEditWhileRunning({
    submitted: 100_000_000,
    draft: 1_000,
    finalEquity: 100_375_000,
    profit: '+375,000원',
  })
})

test('종목 조회에 실패하면 종목을 다시 불러와 투자 결과를 계산한다', async ({ investor }) => {
  await investor.hasInstrumentNotice({ status: 500 }, '종목 목록을 불러오지 못했어요.')

  await investor.canReloadInstruments()
})

test('빈 종목 목록을 다시 조회하면 첫 종목으로 투자 결과를 계산한다', async ({ investor }) => {
  await investor.hasInstrumentNotice({ json: [] }, '지금은 투자 결과를 계산할 수 있는 종목이 없어요.')

  await investor.canReloadInstruments()
})

test('첫 요청이 실패하면 계산 안내와 오류를 거쳐 같은 조건으로 재시도한다', async ({ investor }) => {
  await investor.canRetryAfterFailure(500)
})

const rangeError = '2016.12.29부터 2026.12.29까지 선택할 수 있어요.'
for (const [reason, from, to, message, invalidFields] of [
  ['시작일이 허용 범위보다 이르면', '2016-12-28', '2025-12-31', rangeError, ['start']],
  ['종료일이 허용 범위보다 늦으면', '2016-12-29', '2026-12-30', rangeError, ['end']],
  ['윤년이 아닌 해에 2월 29일을 입력하면', '2025-02-29', '2025-12-31', '날짜를', ['start']],
  ['종료일을 지우면', '2016-12-29', '', '모두 입력', ['end']],
  ['시작일이 종료일보다 늦으면', '2025-01-01', '2024-01-01', '더 이른 날짜', ['start', 'end']],
] as const) {
  test(`${reason} 오류를 안내하고 계산을 막는다`, async ({ investor }) => {
    await investor.hasResult()

    await investor.cannotCalculateForDates(from, to, message, invalidFields)
  })
}

for (const [from, to] of [['2025-01-01', '2025-01-01'], ['2016-12-29', '2026-12-29']]) {
  test(`${from}부터 ${to}까지 입력하면 해당 기간으로 계산한다`, async ({ investor }) => {
    await investor.hasResult()


    await investor.canCalculateForDates(from, to)
  })
}

test('좁은 화면에서 이동평균 기간을 하루씩 조절하고 투자 기간을 선택한다', async ({ investor }) => {
  await investor.hasResult()
  await investor.canAdjustPeriodsAtWidth(widths.narrowMobile)
})

test('최대 기간에서 일봉이 부족하면 시작일 수정으로 가장 이른 날짜를 적용한다', async ({ investor }) => {
  await investor.hasResult()
  await investor.hasWarmupFailure({ from: '2016-12-29', to: '2026-12-29', earliestStart: '2017-01-27', dateLabel: '17년 1월 27일' })


  await investor.canApplyEarliestStart('2017-01-27', '2026-12-29')
})

test('삼성전자 최대 기간에서 일봉이 부족하면 매수 후 보유로 전체 기간을 계산한다', async ({ investor }) => {
  await investor.hasResult()
  await investor.hasWarmupFailure({ from: '2016-12-29', to: '2026-12-29', earliestStart: '2017-01-27', dateLabel: '17년 1월 27일' })

  await investor.canKeepMaxDates('2016-12-29', '2026-12-29')
})

test('시작일을 유지하면 사용 가능한 일봉 수만큼 장기 이동평균을 줄여 계산한다', async ({ investor }) => {
  await investor.hasWarmupChoices(12, '2025-02-01', '25년 2월 1일')

  await investor.canShortenLongPeriod(12, '2025-01-01')
})

test('오류 이후 직접 바꾼 장기 기간은 추천값으로 덮어쓰지 않는다', async ({ investor }) => {
  await investor.hasWarmupChoices(12, '2025-02-01', '25년 2월 1일')

  await investor.canKeepEditedPeriod(10)
})

test('투자금 오류 안내에서 시작 투자금을 바꾸고 나머지 조건은 유지한다', async ({ investor }) => {
  await investor.hasFailure(400, 'EDIT_CASH', 'INVALID_CASH', '시작 투자금을 조정해 주세요.')


  await investor.canCorrectCash(5_000_000)
})

test('Apple의 10년 일봉으로 투자 결과를 계산하고 달러로 표시한다', async ({ investor }) => {
  await investor.hasResult()

  await investor.canCalculateTenYears({ symbol: 'AAPL', name: 'Apple', from: '2016-12-28', to: '2026-12-28', finalEquity: '10029.19' })
})

test('서버가 제공한 새 종목의 이름과 통화, 거래일 범위로 계산한다', async ({ investor }) => {
  investor.hasInstrument({
    symbol: 'VTI', name: 'Vanguard Total Stock Market ETF', currency: 'USD',
    firstDate: '2017-01-03', lastDate: '2026-12-28',
  })
  await investor.hasResult()

  await investor.canCalculateTenYears({
    symbol: 'VTI', name: 'Vanguard Total Stock Market ETF',
    from: '2017-01-03', to: '2026-12-28', finalEquity: '10029.19',
  })
})

test('좁은 화면에서 연도와 월을 골라 장기 투자 시작일을 변경한다', async ({ investor }) => {
  await investor.hasResult()

  await investor.canPickStartAtWidth(widths.narrowMobile, 2020, 2, 29, '2020-02-29')
})

test('종료일을 숫자로 입력하면 시작일 달력에서 같은 날까지 선택할 수 있다', async ({ investor }) => {
  await investor.hasResult()

  await investor.canPickStartOnEndDate('20250102', '2025-01-02')
})

test('시작일을 숫자로 입력하면 종료일 달력에서 같은 날부터 선택할 수 있다', async ({ investor }) => {
  await investor.hasResult()

  await investor.canPickSameDay('20251230', '2025-12-30')
})

test('좁은 화면에서 기업명으로 종목을 바꾸면 새 종목의 투자 결과를 바로 계산한다', async ({ investor }) => {
  await investor.hasResult()

  await investor.canSearchInstrumentAtWidth(widths.narrowMobile, 'app', 'Apple AAPL')
})

test('이동평균 기간이 잘못되면 종목을 바꿔도 계산을 보류하고 기존 결과의 종목을 안내한다', async ({ investor }) => {
  await investor.hasResult()
  await investor.hasInvalidPeriods(20)

  await investor.cannotCalculateSelectedInstrument('Apple')
})

test('시작 투자금 없이 매주 납입하면 누적 원금과 손익을 구분한다', async ({ investor }) => {
  await investor.hasResult()


  await investor.canCalculateWithWeeklyContributions(100_000, '+5,000원')
})

test('매수 후 보유에서 정기 납입을 해제하면 시작 투자금만 전송한다', async ({ investor }) => {
  await investor.hasResult()


  await investor.canStopContributions()
})
