import fieldStyles from '../field.module.css'
import { Select } from '~/Select'
import { Panel } from '../../Panel'
import styles from './Settings.module.css'
import { useImperativeHandle, useRef, useState, type Ref } from 'react'
import { flushSync } from 'react-dom'
import type { EditAction, EditSettings, Warmup } from '../../failure'
import { useBooleanState } from 'react-simplikit'
import type { Conditions, Draft } from '../../conditions'
import type { Instrument } from '../../instruments'
import { createDraft, DraftContext, draftForInstrument, requestConditions } from '../draft'
import { useStore } from 'zustand'
import { SettingsActions } from '../SettingsActions'
import { StrategyFields } from '../StrategyFields'
import { PeriodField } from '../PeriodField'
import { InitialCashField } from '../InitialCashField'
import { RunBacktestButton } from '../RunBacktestButton'

type SettingsProps = {
  pending: boolean
  instruments: Instrument[]
  initial: Conditions
  submitted: Conditions
  onRun: (value: Conditions) => void
  ref: Ref<EditSettings>
}

const strategySelector = '[role="combobox"][aria-label="투자 전략"]'
const targets: Record<EditAction, string> = {
  EDIT_CASH: '#initialCash',
  EDIT_PERIODS: '#shortPeriod',
  EDIT_STRATEGY: strategySelector,
  EDIT_DATES: '#start',
  DELAY_START: '#start',
  CHECK_SETTINGS: strategySelector,
}

export function Settings({ pending, instruments, initial, submitted, onRun, ref }: SettingsProps) {
  const formId = 'config'
  const form = useRef<HTMLFormElement>(null)
  const [store] = useState(() => createDraft(initial))
  const symbol = useStore(store, draft => draft.symbol)
  const instrument = instruments.find(item => item.symbol === symbol)
  const options = Object.fromEntries(instruments.map(item => [item.symbol, item.name]))
  const [expanded, { toggle, setFalse: collapse, setTrue: expand }] = useBooleanState()

  useImperativeHandle(ref, () => (action, warmup) => {
    const shouldFocusLongPeriod = action === 'EDIT_PERIODS' && warmup?.canShorten
    flushSync(() => {
      expand()
      if (!warmup) return
      const adjustment = warmupAdjustment(action, store.getState(), submitted, warmup)
      if (adjustment) store.setState(adjustment)
    })
    const target = form.current?.querySelector<HTMLElement>(shouldFocusLongPeriod ? '#longPeriod' : targets[action])
      ?? form.current?.querySelector<HTMLElement>(strategySelector)
    target?.focus()
    target?.scrollIntoView({ block: 'center' })
  }, [expand, store, submitted])

  function changeSymbol(nextSymbol: string) {
    const next = instruments.find(item => item.symbol === nextSymbol)
    if (!next) return

    store.setState(draft => draftForInstrument(draft, instrument, next))
  }

  function submit() {
    if (pending) return
    const draft = store.getState()
    const request = requestConditions(draft, instrument)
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
            <Select label="종목" options={options} value={symbol} onChange={changeSymbol} />
          </div>
          <StrategyFields />
          <PeriodField range={instrument} />
          {instrument && <InitialCashField currency={instrument.currency} />}
          <RunBacktestButton pending={pending} range={instrument} />
        </form>
      </Panel>
    </DraftContext>
  )
}

function warmupAdjustment(action: EditAction, draft: Draft, submitted: Conditions, warmup: Warmup) {
  if (!matchesSubmittedWarmup(draft, submitted)) return

  switch (action) {
    case 'DELAY_START': {
      const start = warmup.earliestStart
      if (start && start <= draft.end) return { start }
      return
    }
    case 'EDIT_PERIODS': {
      const { shortPeriod } = draft
      const { canShorten, availableDays } = warmup
      const keepsPeriodsOrdered = shortPeriod !== undefined && shortPeriod < availableDays
      if (canShorten && keepsPeriodsOrdered) return { longPeriod: availableDays }
    }
  }
}

function matchesSubmittedWarmup(draft: Draft, submitted: Conditions) {
  const matchesInstrumentAndStart = draft.symbol === submitted.symbol && draft.start === submitted.start
  const usesSubmittedWarmupPeriod = draft.strategy === 'SMA_CROSSOVER' && draft.longPeriod === submitted.longPeriod
  return matchesInstrumentAndStart && usesSubmittedWarmupPeriod
}
