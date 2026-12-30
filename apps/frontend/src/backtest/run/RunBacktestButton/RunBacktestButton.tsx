import { useStore } from 'zustand'
import { requestConditions, useDraftStore } from '../draft'
import { Button } from '~/Button'
import type { TradingDates } from '../../instruments'

export function RunBacktestButton({ pending, range }: { pending: boolean; range: TradingDates | undefined }) {
  const invalid = useStore(useDraftStore(), draft => !requestConditions(draft, range))
  return (
    <Button variant="fill" type="submit" disabled={pending || invalid}>
      {pending ? '계산 중…' : '백테스트 실행'}
    </Button>
  )
}
