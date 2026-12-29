import styles from './SettingsActions.module.css'
import { Button } from '~/Button'

function ResetSettingsButton({ expanded, reset }: { expanded: boolean; reset: () => void }) {
  return (
    <Button className={styles.reset} data-open={expanded} aria-label="설정 초기화" onClick={reset}>
      초기화
    </Button>
  )
}

type ToggleProps = { expanded: boolean; toggle: () => void }

function ToggleSettingsButton({ expanded, toggle }: ToggleProps) {
  return (
    <Button
      variant="weak"
      className={styles.toggle}
      aria-expanded={expanded}
      aria-controls="config"
      onClick={toggle}
    >
      {expanded ? '접기' : '조건 변경'}
    </Button>
  )
}

export function SettingsActions({ reset, expanded, toggle }: ToggleProps & { reset: () => void }) {
  return (
    <>
      <ResetSettingsButton expanded={expanded} reset={reset} />
      <ToggleSettingsButton expanded={expanded} toggle={toggle} />
    </>
  )
}
