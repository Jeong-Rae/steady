import fieldStyles from '../field.module.css'
import { Button } from '~/Button'
import { Select } from '~/Select'
import { Panel } from '../../Panel'
import styles from './Settings.module.css'
import { useImperativeHandle, useRef, useState, type Ref } from 'react'
import { flushSync } from 'react-dom'
import type { EditAction } from '../../failure'
import { useBooleanState } from 'react-simplikit'
import { defaults, instrumentCurrency, instruments, type Conditions, type Symbol } from '../../conditions'
import { createDraft, DraftContext, inDateRange, requestConditions } from '../draft'
import { useTradingDates } from '../tradingDates'
import { useStore } from 'zustand'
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

const strategySelector = '[role="combobox"][aria-label="투자 전략"]'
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
  const symbol = useStore(store, draft => draft.symbol)
  const { data: tradingDates, error, refetch } = useTradingDates()
  const range = tradingDates?.[symbol]
  const [expanded, { toggle, setFalse: collapse, setTrue: expand }] = useBooleanState()

  useImperativeHandle(ref, () => (action) => {
    flushSync(expand)
    const target = form.current?.querySelector<HTMLElement>(targets[action])
      ?? form.current?.querySelector<HTMLElement>(strategySelector)
    target?.focus()
    target?.scrollIntoView({ block: 'center' })
  }, [expand])

  function changeSymbol(nextSymbol: Symbol) {
    const nextRange = tradingDates?.[nextSymbol]
    if (!nextRange) return

    const currency = instrumentCurrency(nextSymbol)
    const initialCash = currency === 'USD' ? 10_000 : defaults.initialCash
    store.setState(draft => ({
      symbol: nextSymbol,
      start: inDateRange(draft.start, nextRange) ? draft.start : nextRange.firstDate,
      end: inDateRange(draft.end, nextRange) ? draft.end : nextRange.lastDate,
      initialCash: instrumentCurrency(draft.symbol) === currency ? draft.initialCash : initialCash,
    }))
  }

  function submit() {
    if (pending) return
    const draft = store.getState()
    const request = requestConditions(draft, tradingDates?.[draft.symbol])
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
            <Select label="종목" options={instruments} value={symbol} onChange={changeSymbol} disabled={!tradingDates} />
          </div>
          <StrategyFields />
          <PeriodField range={range} />
          {error && (
            <div role="alert">
              종목별 일봉 범위를 불러오지 못했어요. <Button onClick={() => void refetch()}>일봉 범위 다시 불러오기</Button>
            </div>
          )}
          <InitialCashField />
          <RunBacktestButton pending={pending} range={range} />
        </form>
      </Panel>
    </DraftContext>
  )
}
