import './Settings.css'
import { useState } from 'react'
import { useBooleanState } from 'react-simplikit'
import { omit } from 'es-toolkit'
import { defaults, type Conditions } from '../model'
import { SettingsHeader } from './SettingsHeader'
import { StrategyFields, invalidPeriods } from './StrategyFields'
import { PeriodField } from './PeriodField'
import { InitialCashField, maxInitialCash } from './InitialCashField'
import { RunBacktestButton } from './RunBacktestButton'

export function Settings({ pending, run }: { pending: boolean; run: (value: Conditions) => void }) {
  const [draft, set] = useState(defaults)
  const [expanded, { toggle, setFalse: collapse }] = useBooleanState()
  const sma = draft.strategy === 'SMA_CROSSOVER'
  const invalid = invalidPeriods(draft) || draft.initialCash > maxInitialCash
  const update = (patch: Partial<Conditions>) => set((current) => ({ ...current, ...patch }))
  return (
    <aside className="panel settings" data-open={expanded}>
      <SettingsHeader
        reset={() => set(defaults)}
        expanded={expanded}
        toggle={toggle}
      />
      <form
        id="config"
        onSubmit={(e) => {
          e.preventDefault()
          if (invalid || pending) return
          run(sma ? draft : omit(draft, ['shortPeriod', 'longPeriod']))
          collapse()
          if (expanded) window.scrollTo(0, 0)
        }}
      >
        <div className="field">
          <span>종목</span>
          <div className="stock">
            <span className="samsung">SAMSUNG</span>삼성전자 <small>005930</small>
          </div>
        </div>

        <StrategyFields draft={draft} update={update} />
        <PeriodField dates={draft} update={update} />
        <InitialCashField
          cash={draft.initialCash}
          onChange={(initialCash) => update({ initialCash })}
        />
        <RunBacktestButton pending={pending} invalid={invalid} />
      </form>
    </aside>
  )
}
