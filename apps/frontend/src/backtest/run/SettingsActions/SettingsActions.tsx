import styles from '@/backtest/run/SettingsActions/SettingsActions.module.css'
import { Button } from '@/s3d/Button'

function ResetSettingsButton({ expanded, onReset }: { expanded: boolean; onReset: () => void }) {
  return (
    <Button className={expanded ? styles.reset : styles.reset + ' ' + styles.collapsed} aria-label="설정 초기화" onClick={onReset}>
      초기화
    </Button>
  )
}

type ToggleProps = { formId: string; expanded: boolean; onToggle: () => void }

function ToggleSettingsButton({ formId, expanded, onToggle }: ToggleProps) {
  return (
    <Button
      variant="weak"
      className={styles.toggle}
      aria-expanded={expanded}
      aria-controls={formId}
      onClick={onToggle}
    >
      {expanded ? '접기' : '조건 변경'}
    </Button>
  )
}

export function SettingsActions({ onReset, ...toggle }: ToggleProps & { onReset: () => void }) {
  return (
    <>
      <ResetSettingsButton expanded={toggle.expanded} onReset={onReset} />
      <ToggleSettingsButton {...toggle} />
    </>
  )
}
