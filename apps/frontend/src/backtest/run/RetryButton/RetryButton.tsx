import { Button } from '~/Button'

export function RetryButton({ retry }: { retry: () => void }) {
  return (
    <Button variant="weak" onClick={() => retry()}>
      다시 시도
    </Button>
  )
}
