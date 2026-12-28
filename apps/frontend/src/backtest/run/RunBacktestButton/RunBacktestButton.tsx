import styles from '../settings.module.css'
import { useStore } from 'zustand'
import { invalidDraft, useDraftStore } from '../draft'
import { Button } from '~/Button'

export function RunBacktestButton({ pending }: { pending: boolean }) {
  const invalid = useStore(useDraftStore(), invalidDraft)
  return (
    <Button className={styles['run-backtest']} variant="fill" type="submit" disabled={pending || invalid}>
      {pending ? '계산 중…' : '백테스트 실행'}
    </Button>
  )
}
