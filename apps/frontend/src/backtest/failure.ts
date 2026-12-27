export const editActions = {
  CHECK_SETTINGS: '설정 확인',
  EDIT_STRATEGY: '투자 전략 변경',
  EDIT_PERIODS: '이동평균 기간 수정',
  EDIT_DATES: '투자 기간 수정',
  DELAY_START: '시작일 수정',
  EDIT_CASH: '초기 투자금 수정',
}

export type EditAction = keyof typeof editActions
type Action = EditAction | 'RELOAD' | 'RETRY'

export class BacktestFailure extends Error {
  constructor(message: string, readonly action: Action) {
    super(message)
  }
}

function isAction(value: unknown): value is Action {
  return typeof value === 'string' && (value === 'RETRY' || value === 'RELOAD' || Object.hasOwn(editActions, value))
}

export async function readFailure(response: Response) {
  const problem = await response.json().catch(() => null)
  if (typeof problem?.code === 'string' && isAction(problem.action) &&
      typeof problem.detail === 'string' && typeof problem.suggestion === 'string') {
    return new BacktestFailure(problem.detail + ' ' + problem.suggestion, problem.action)
  }

  if (response.status === 422) {
    return new BacktestFailure('거래일이나 선행 일봉이 부족해요. 투자 기간을 조정해 주세요.', 'EDIT_DATES')
  }
  if (response.status === 400) {
    return new BacktestFailure('기간과 초기 투자금, 전략 설정을 확인해 주세요.', 'CHECK_SETTINGS')
  }
  return new BacktestFailure('서버에 연결할 수 없어요. 잠시 후 다시 실행해 주세요.', 'RETRY')
}
