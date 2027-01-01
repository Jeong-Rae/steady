import { useStore } from 'zustand'
import { requestConditions, useDraftStore } from '@/backtest/run/draft'
import { Button } from '@/s3d/Button'
import type { Instrument } from '@/backtest/instruments'

export function CalculateInvestmentResultButton({ pending, range }: { pending: boolean; range: Instrument | undefined }) {
  const invalid = useStore(useDraftStore(), draft => !requestConditions(draft, range))
  return (
    <Button variant="fill" type="submit" loading={pending} disabled={invalid}>
      {pending ? '계산 중…' : '투자 결과 계산하기'}
    </Button>
  )
}
