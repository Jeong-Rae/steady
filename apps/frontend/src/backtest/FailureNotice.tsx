import { Asset } from '~/Asset'
import type { ReactNode } from 'react'
import { ResultSection } from '~/ResultSection'

type FailureNoticeProps = {
  title: string
  description?: ReactNode
  action: ReactNode
}

export function FailureNotice({ title, description, action }: FailureNoticeProps) {
  return (
    <div role="alert">
      <ResultSection
        figure={<Asset name="error" size={36} />}
        title={title}
        description={description}
        action={action}
      />
    </div>
  )
}
