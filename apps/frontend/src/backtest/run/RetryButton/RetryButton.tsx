import { Button } from '~/Button'

export function RetryButton({ onRetry }: { onRetry: () => void }) {
  return (
    <Button variant="weak" onClick={() => onRetry()}>
      다시 시도
    </Button>
  )
}
