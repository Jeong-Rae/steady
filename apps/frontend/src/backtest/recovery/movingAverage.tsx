import { strategies, type InvestmentConditions } from '@/backtest/conditions'
import { actions, type InvestmentCalculationFailure } from '@/backtest/failure'
import type { Choice, Notice } from '@/backtest/recovery/types'

const startDateFormat = new Intl.DateTimeFormat('ko-KR', {
  year: '2-digit', month: 'long', day: 'numeric', timeZone: 'UTC',
})

type MovingAverage = Extract<InvestmentConditions, { strategy: 'SMA_CROSSOVER' }>

export function movingAverageWarmup(request: MovingAverage, { warmup }: InvestmentCalculationFailure): Notice | undefined {
  if (!warmup || warmup.availableDays >= request.longPeriod) return

  const { availableDays, earliestStart } = warmup
  const canShorten = availableDays > request.shortPeriod
  const choices: Choice[] = []

  if (earliestStart && earliestStart > request.start && earliestStart <= request.end) {
    const date = startDateFormat.format(new Date(earliestStart))
    choices.push({
      explanation: <>{request.longPeriod}일 이동평균을 유지하려면 <strong>{date}</strong>부터 시작할 수 있어요.</>,
      command: { kind: 'suggest', field: 'start', value: earliestStart, label: actions.DELAY_START.label },
    })
  } else if (!canShorten) {
    choices.push({
      explanation: <><strong>시작일과 종료일</strong>을 더 늦은 날짜로 변경해 주세요.</>,
      command: actions.EDIT_DATES,
    })
  }

  choices.push(canShorten ? {
    explanation: <>시작일을 그대로 두려면 장기 이동평균을 <strong>{availableDays}일&nbsp;이하</strong>로 줄여 주세요.</>,
    command: { kind: 'suggest', field: 'longPeriod', value: availableDays, label: '장기 이동평균 수정' },
  } : {
    explanation: <>시작일을 그대로 두려면 <strong>{strategies.BUY_AND_HOLD}</strong> 전략을 선택해 주세요.</>,
    command: actions.EDIT_STRATEGY,
  })

  return {
    title: '이동평균을 계산할 수 없어요.',
    reason: `시작일 전 주가 기록은 ${availableDays}거래일분이에요. 최소 ${request.longPeriod}거래일분이 필요해요.`,
    choices,
  }
}
