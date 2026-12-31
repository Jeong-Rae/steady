import fieldStyles from '../field.module.css'
import { Select } from '~/Select'
import { Panel } from '../../Panel'
import styles from './Settings.module.css'
import { useImperativeHandle, useRef, type SubmitEvent, type Ref } from 'react'
import { flushSync } from 'react-dom'
import { isEqual, omit } from 'es-toolkit'
import type { EditSettings } from '../../recovery/types'
import { useBooleanState } from 'react-simplikit'
import type { Conditions } from '../../conditions'
import type { Instrument } from '../../instruments'
import { useDraftStore, draftForInstrument, requestConditions } from '../draft'
import { useStore } from 'zustand'
import { SettingsActions } from '../SettingsActions'
import { StrategyFields } from '../StrategyFields'
import { PeriodField } from '../PeriodField'
import { InitialCashField } from '../InitialCashField'
import { RunBacktestButton } from '../RunBacktestButton'

type SettingsProps = {
  pending: boolean
  instruments: Instrument[]
  submitted: Conditions
  onRun: (value: Conditions) => void
  ref: Ref<EditSettings>
}

const strategySelector = '[role="combobox"][aria-label="투자 전략"]'

export function Settings({ pending, instruments, submitted, onRun, ref }: SettingsProps) {
  const formId = 'config'
  const form = useRef<HTMLFormElement>(null)
  const store = useDraftStore()
  const symbol = useStore(store, draft => draft.symbol)
  const instrument = instruments.find(item => item.symbol === symbol)
  const options = Object.fromEntries(instruments.map(item => [item.symbol, item.name]))
  const [expanded, { toggle, setFalse: collapse, setTrue: expand }] = useBooleanState()

  useImperativeHandle(ref, () => command => {
    flushSync(() => {
      expand()
      if (command.kind !== 'suggest') return

      // 오류가 난 뒤 계산 조건을 편집했다면 추천값으로 덮어쓰지 않습니다.
      const draft = store.getState()
      if (!isEqual(omit(draft, ['initialCash', 'currency', 'cashCurrency', 'rate']), omit(submitted, ['initialCash']))) return
      const change = { [command.field]: command.value }
      if (requestConditions({ ...draft, ...change }, instrument)) store.setState(change)
    })
    const selector = command.field === 'strategy' ? strategySelector : `#${command.field}`
    const target = form.current?.querySelector<HTMLElement>(selector)
      ?? form.current?.querySelector<HTMLElement>(strategySelector)
    target?.focus()
    target?.scrollIntoView({ block: 'center' })
  }, [expand, store, submitted, instrument])

  function changeSymbol(nextSymbol: string) {
    const next = instruments.find(item => item.symbol === nextSymbol)
    if (!next) return

    store.setState(draft => draftForInstrument(draft, instrument, next))
  }

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const draft = store.getState()
    const request = requestConditions(draft, instrument)
    if (!request) return
    onRun(request)
    collapse()
    if (expanded) window.scrollTo(0, 0)
  }

  return (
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
      <form ref={form} id={formId} onSubmit={submit}>
        <div className={styles.fields}>
          <div className={fieldStyles.field}>
            <span>종목</span>
            <Select label="종목" options={options} value={symbol} onChange={changeSymbol} />
          </div>
          <StrategyFields />
          <PeriodField range={instrument} />
          {instrument && <InitialCashField currency={instrument.currency} />}
        </div>
        <RunBacktestButton pending={pending} range={instrument} />
      </form>
    </Panel>
  )
}
