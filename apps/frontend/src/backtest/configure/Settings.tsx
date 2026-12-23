import './Settings.css'
import { useState } from 'react'
import { useBooleanState } from 'react-simplikit'
import type { Conditions } from '../model'
import { createDraft, DraftContext, invalidDraft, requestConditions } from './draft'
import { SettingsHeader } from './SettingsHeader'
import { StrategyFields } from './StrategyFields'
import { PeriodField } from './PeriodField'
import { InitialCashField } from './InitialCashField'
import { RunBacktestButton } from './RunBacktestButton'

export function Settings({ pending, run }: { pending: boolean; run: (value: Conditions) => void }) {
  const [store] = useState(createDraft)
  const [expanded, { toggle, setFalse: collapse }] = useBooleanState()

  function submit() {
    const draft = store.getState()
    if (pending || invalidDraft(draft)) return
    run(requestConditions(draft))
    collapse()
    if (expanded) window.scrollTo(0, 0)
  }

  return (
    <DraftContext value={store}>
      <aside className="panel settings" data-open={expanded}>
        <SettingsHeader
          reset={() => store.setState(store.getInitialState(), true)}
          expanded={expanded}
          toggle={toggle}
        />
        <form id="config" action={submit}>
          <div className="field">
            <span>종목</span>
            <div className="stock">
              <span className="samsung">SAMSUNG</span>삼성전자 <small className="numeral">005930</small>
            </div>
          </div>
          <StrategyFields />
          <PeriodField />
          <InitialCashField />
          <RunBacktestButton pending={pending} />
        </form>
      </aside>
    </DraftContext>
  )
}
