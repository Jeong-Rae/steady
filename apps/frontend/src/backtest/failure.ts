export const actions = {
  CHECK_SETTINGS: { label: '투자 조건 확인', kind: 'edit', field: 'strategy' },
  EDIT_STRATEGY: { label: '투자 전략 변경', kind: 'edit', field: 'strategy' },
  EDIT_PERIODS: { label: '이동평균 기간 수정', kind: 'edit', field: 'shortPeriod' },
  EDIT_DATES: { label: '투자 기간 수정', kind: 'edit', field: 'start' },
  DELAY_START: { label: '시작일 수정', kind: 'edit', field: 'start' },
  EDIT_CASH: { label: '시작 투자금 수정', kind: 'edit', field: 'initialCash' },
  RELOAD: { label: '새로고침', kind: 'reload' },
  RETRY: { label: '다시 시도', kind: 'retry' },
} as const

export type Action = keyof typeof actions
export type Warmup = { availableDays: number; earliestStart?: string }

export class InvestmentCalculationFailure extends Error {
  constructor(
    message: string,
    readonly action: Action,
    readonly guidance?: string,
    readonly code?: string,
    readonly warmup?: Warmup,
  ) {
    super(message)
  }
}
