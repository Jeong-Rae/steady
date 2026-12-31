import type { ReactNode } from 'react'
import { ResultSection } from '@/s3d/ResultSection'

type FailureNoticeProps = {
  title: string
  description?: ReactNode
  action: ReactNode
}

export function FailureNotice({ title, description, action }: FailureNoticeProps) {
  return (
    <div role="alert">
      <ResultSection
        figure={
          // [TODO] 오류 아이콘을 3D 스타일 에셋으로 교체합니다.
          <svg width="36" height="36" viewBox="0 0 36 36" fill="currentColor">
            <circle cx="18" cy="18" r="18" opacity="0.1" />
            <path d="M18 10v10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <circle cx="18" cy="26" r="1.8" />
          </svg>
        }
        title={title}
        description={description}
        action={action}
      />
    </div>
  )
}
