export const editActions = {
  CHECK_SETTINGS: '설정 확인',
  EDIT_STRATEGY: '투자 전략 변경',
  EDIT_PERIODS: '이동평균 기간 수정',
  EDIT_DATES: '투자 기간 수정',
  DELAY_START: '시작일 수정',
  EDIT_CASH: '초기 투자금 수정',
}

export type EditAction = keyof typeof editActions
export type EditSettings = (action: EditAction, start?: string) => void
export type Action = EditAction | 'RELOAD' | 'RETRY'

export class BacktestFailure extends Error {
  constructor(message: string, readonly action: Action, readonly earliestStart?: string) {
    super(message)
  }
}
