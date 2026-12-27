import { Button } from '~/Button'

export function RetryButton({ retry }: { retry: () => void }) {
  return (
    <Button appearance="soft" onClick={() => retry()}>
      다시 시도
    </Button>
  )
}
