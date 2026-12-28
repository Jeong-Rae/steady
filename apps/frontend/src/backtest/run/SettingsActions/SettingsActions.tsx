import styles from '../settings.module.css'
import { Button } from '~/Button'

function ResetSettingsButton({ reset }: { reset: () => void }) {
  return (
    <Button className={styles.reset} aria-label="설정 초기화" onClick={reset}>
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

export function SettingsActions({ reset, ...toggleProps }: ToggleProps & { reset: () => void }) {
  return (
    <>
      <ResetSettingsButton reset={reset} />
      <ToggleSettingsButton {...toggleProps} />
    </>
  )
}
