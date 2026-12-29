import fieldStyles from '../field.module.css'
import { Numeral } from '~/Numeral'
import { Panel } from '../../Panel'
import styles from './Settings.module.css'
import { useImperativeHandle, useRef, useState, type Ref } from 'react'
import { flushSync } from 'react-dom'
import type { EditAction } from '../../failure'
import { useBooleanState } from 'react-simplikit'
import type { Conditions } from '../../conditions'
import { createDraft, DraftContext, requestConditions } from '../draft'
import { SettingsActions } from '../SettingsActions'
import { StrategyFields } from '../StrategyFields'
import { PeriodField } from '../PeriodField'
import { InitialCashField } from '../InitialCashField'
import { RunBacktestButton } from '../RunBacktestButton'

type SettingsProps = {
  pending: boolean
  onRun: (value: Conditions) => void
  ref: Ref<(action: EditAction) => void>
}

const strategySelector = '[role="combobox"]'
const targets: Record<EditAction, string> = {
  EDIT_CASH: '#initialCash',
  EDIT_PERIODS: '#shortPeriod',
  EDIT_STRATEGY: strategySelector,
  EDIT_DATES: '#start',
  DELAY_START: '#start',
  CHECK_SETTINGS: strategySelector,
}

export function Settings({ pending, onRun, ref }: SettingsProps) {
  const formId = 'config'
  const form = useRef<HTMLFormElement>(null)
  const [store] = useState(createDraft)
  const [expanded, { toggle, setFalse: collapse, setTrue: expand }] = useBooleanState()

  useImperativeHandle(ref, () => (action) => {
    flushSync(expand)
    const target = form.current?.querySelector<HTMLElement>(targets[action])
      ?? form.current?.querySelector<HTMLElement>(strategySelector)
    target?.focus()
    target?.scrollIntoView({ block: 'center' })
  }, [expand])

  function submit() {
    if (pending) return
    const request = requestConditions(store.getState())
    if (!request) return
    onRun(request)
    collapse()
    if (expanded) window.scrollTo(0, 0)
  }

  return (
    <DraftContext value={store}>
      <Panel
        as="aside"
        className={expanded ? styles.settings : styles.settings + ' ' + styles.collapsed}
        title="백테스트 설정"
        actions={
          <SettingsActions
            formId={formId}
            onReset={() => store.setState(store.getInitialState(), true)}
            expanded={expanded}
            onToggle={toggle}
          />
        }
      >
        <form ref={form} id={formId} action={submit}>
          <div className={fieldStyles.field}>
            <span>종목</span>
            <div className={styles.stock}>
              <span className={styles.samsung}>SAMSUNG</span>삼성전자 <small><Numeral>005930</Numeral></small>
            </div>
          </div>
          <StrategyFields />
          <PeriodField />
          <InitialCashField />
          <RunBacktestButton pending={pending} />
        </form>
      </Panel>
    </DraftContext>
  )
}
