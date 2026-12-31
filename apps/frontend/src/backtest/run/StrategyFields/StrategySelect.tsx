import { Field } from '@/s3d/Field'
import { Select } from '@/s3d/Select'
import { useStore } from 'zustand'
import { strategies } from '@/backtest/conditions'
import { useDraftStore } from '@/backtest/run/draft'

export function StrategySelect() {
  const store = useDraftStore()
  const strategy = useStore(store, draft => draft.strategy)

  return (
    <Field label="투자 전략" htmlFor="strategy">
      <Select
        id="strategy"
        label="투자 전략"
        options={strategies}
        value={strategy}
        onChange={strategy => store.setState({ strategy })}
      />
    </Field>
  )
}
