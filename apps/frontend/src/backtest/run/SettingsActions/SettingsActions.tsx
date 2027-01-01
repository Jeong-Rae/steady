import { useDraftStore } from '@/backtest/run/draft'
import styles from '@/backtest/run/SettingsActions/SettingsActions.module.css'
import { IconButton } from '@/s3d/IconButton'
import { Button } from '@/s3d/Button'

function ResetSettingsButton({ expanded }: { expanded: boolean }) {
  const store = useDraftStore()

  function resetSettings() {
    store.setState(store.getInitialState(), true)
  }

  return (
    <Button className={expanded ? styles.reset : styles.reset + ' ' + styles.collapsed} aria-label="투자 조건 초기화" onClick={resetSettings}>
      초기화
    </Button>
  )
}

type ToggleProps = { formId: string; expanded: boolean; onToggle: () => void }

function ToggleSettingsButton({ formId, expanded, onToggle }: ToggleProps) {
  return (
    <IconButton
      icon={expanded ? 'collapse' : 'expand'}
      iconSize={20}
      aria-label={expanded ? '투자 조건 접기' : '투자 조건 펼치기'}
      className={styles.toggle}
      aria-expanded={expanded}
      aria-controls={formId}
      onClick={onToggle}
    />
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
