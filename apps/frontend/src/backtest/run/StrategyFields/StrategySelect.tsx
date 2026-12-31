import { Field } from '~/Field'
import { Select } from '~/Select'
import { useStore } from 'zustand'
import { strategies } from '../../conditions'
import { useDraftStore } from '../draft'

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
