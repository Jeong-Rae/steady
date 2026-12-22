import { RotateCcw, SlidersHorizontal, ChevronDown } from 'lucide-react'
import { Button } from '~/Button'

function ResetSettingsButton({ reset }: { reset: () => void }) {
  return (
    <Button className="reset" aria-label="설정 초기화" title="설정 초기화" onClick={reset}>
      <RotateCcw size={18} />
    </Button>
  )
}

type ToggleProps = { expanded: boolean; toggle: () => void }

function ToggleSettingsButton({ expanded, toggle }: ToggleProps) {
  return (
    <Button
      appearance="soft"
      className="toggle"
      aria-expanded={expanded}
      aria-controls="config"
      onClick={toggle}
    >
      {expanded ? '접기' : '조건 변경'}
      <ChevronDown size={16} />
    </Button>
  )
}

export function SettingsHeader({ reset, ...toggleProps }: ToggleProps & { reset: () => void }) {
  return (
    <div className="row">
      <h2>
        <SlidersHorizontal size={21} />
        백테스트 설정
      </h2>
      <ResetSettingsButton reset={reset} />
      <ToggleSettingsButton {...toggleProps} />
    </div>
  )
}
