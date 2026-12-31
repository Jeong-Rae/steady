import { useDraftStore } from '@/backtest/run/draft'
import styles from '@/backtest/run/SettingsActions/SettingsActions.module.css'
import { Button } from '@/s3d/Button'

function ResetSettingsButton({ expanded }: { expanded: boolean }) {
  const store = useDraftStore()

  function resetSettings() {
    store.setState(store.getInitialState(), true)
  }

  return (
    <Button className={expanded ? styles.reset : styles.reset + ' ' + styles.collapsed} aria-label="설정 초기화" onClick={resetSettings}>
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

export function SettingsActions(toggle: ToggleProps) {
  return (
    <>
      <ResetSettingsButton expanded={toggle.expanded} />
      <ToggleSettingsButton {...toggle} />
    </>
  )
}
