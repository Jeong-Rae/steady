import { BottomActions } from '@/s3d/BottomActions'
import { ScrollArea } from '@/s3d/ScrollArea'
import { Panel } from '@/backtest/Panel'
import styles from '@/backtest/run/Settings/Settings.module.css'
import { useImperativeHandle, useRef, type SubmitEvent, type Ref } from 'react'
import { flushSync } from 'react-dom'
import { isEqual, omit } from 'es-toolkit'
import type { EditSettings } from '@/backtest/recovery/types'
import { useBooleanState } from 'react-simplikit'
import type { Conditions } from '@/backtest/conditions'
import type { Instrument } from '@/backtest/instruments'
import { useDraftStore, requestConditions } from '@/backtest/run/draft'
import { useStore } from 'zustand'
import { SettingsActions } from '@/backtest/run/SettingsActions'
import { StrategyFields } from '@/backtest/run/StrategyFields'
import { PeriodField } from '@/backtest/run/PeriodField'
import { ContributionFields } from '@/backtest/run/ContributionFields'
import { InitialCashField } from '@/backtest/run/InitialCashField'
import { RunBacktestButton } from '@/backtest/run/RunBacktestButton'

type SettingsProps = {
  pending: boolean
  instruments: Instrument[]
  submitted: Conditions
  onRun: (value: Conditions) => void
  ref: Ref<EditSettings>
}

export function Settings({ pending, instruments, submitted, onRun, ref }: SettingsProps) {
  const formId = 'config'
  const form = useRef<HTMLFormElement>(null)
  const store = useDraftStore()
  const symbol = useStore(store, draft => draft.symbol)
  const instrument = instruments.find(item => item.symbol === symbol)
  const [expanded, { toggle, setFalse: collapse, setTrue: expand }] = useBooleanState()

  useImperativeHandle(ref, () => command => {
    flushSync(() => {
      expand()
      if (command.kind !== 'suggest') return

      // 오류가 난 뒤 계산 조건을 편집했다면 추천값으로 덮어쓰지 않습니다.
      const draft = store.getState()
      const current = requestConditions(draft, instrument)
      if (!current || !isEqual(omit(current, ['initialCash']), omit(submitted, ['initialCash']))) return
      const change = { [command.field]: command.value }
      if (requestConditions({ ...draft, ...change }, instrument)) store.setState(change)
    })
    const target = form.current?.querySelector<HTMLElement>(`#${command.field}`)
      ?? form.current?.querySelector<HTMLElement>('#strategy')
    target?.focus()
    target?.scrollIntoView({ block: 'center' })
  }, [expand, store, submitted, instrument])

  function toggleSettings() {
    flushSync(toggle)
    if (!expanded) form.current?.closest('aside')?.scrollIntoView({ block: 'nearest' })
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
      actions={<SettingsActions formId={formId} expanded={expanded} onToggle={toggleSettings} />}
    >
      <form ref={form} id={formId} onSubmit={submit}>
        <ScrollArea label="투자 조건" scrollFog>
          <div className={styles.fields}>
            <StrategyFields />
            <PeriodField range={instrument} />
            {instrument && (
              <>
                <InitialCashField currency={instrument.currency} />
                <ContributionFields source={instrument.currency} />
              </>
            )}
          </div>
        </ScrollArea>
        <BottomActions.Single>
          <RunBacktestButton pending={pending} range={instrument} />
        </BottomActions.Single>
      </form>
    </Panel>
  )
}
