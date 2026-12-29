import { useStore } from 'zustand'
import { requestConditions, useDraftStore } from '../draft'
import { Button } from '~/Button'

export function RunBacktestButton({ pending }: { pending: boolean }) {
  const invalid = useStore(useDraftStore(), draft => !requestConditions(draft))
  return (
    <Button variant="fill" type="submit" disabled={pending || invalid}>
      {pending ? '계산 중…' : '백테스트 실행'}
    </Button>
  )
}
