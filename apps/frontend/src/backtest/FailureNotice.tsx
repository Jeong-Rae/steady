import errorAsset from '@/assets/status/error.svg'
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
        figure={<Asset src={errorAsset} size={36} color="original" />}
        title={title}
        description={description}
        action={action}
      />
    </div>
  )
}
