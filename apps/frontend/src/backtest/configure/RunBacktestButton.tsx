import { Play } from 'lucide-react'
import { Button } from '~/Button'

export function RunBacktestButton({ pending, invalid }: { pending: boolean; invalid: boolean }) {
  return (
    <Button className="run-backtest" appearance="fill" type="submit" disabled={pending || invalid}>
      <Play size={17} fill="currentColor" />
      {pending ? '계산 중…' : '백테스트 실행'}
    </Button>
  )
}
