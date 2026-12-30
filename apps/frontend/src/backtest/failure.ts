export const editActions = {
  CHECK_SETTINGS: '설정 확인',
  EDIT_STRATEGY: '투자 전략 변경',
  EDIT_PERIODS: '이동평균 기간 수정',
  EDIT_DATES: '투자 기간 수정',
  DELAY_START: '시작일 수정',
  EDIT_CASH: '초기 투자금 수정',
}

export type EditAction = keyof typeof editActions
export type EditSettings = (action: EditAction, warmup?: Warmup) => void
export type Action = EditAction | 'RELOAD' | 'RETRY'

export type Warmup = {
  requiredDays: number
  availableDays: number
  earliestStart?: string
  canShorten: boolean
}

export class BacktestFailure extends Error {
  constructor(message: string, readonly action: Action, readonly guidance?: string | Warmup) {
    super(message)
  }
}
