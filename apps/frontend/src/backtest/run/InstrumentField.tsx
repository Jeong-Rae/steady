import { Field } from '~/Field'
import { Select } from '~/Select'
import type { Instrument } from '../instruments'
import { draftForInstrument, useDraftStore } from './draft'

type InstrumentFieldProps = {
  instruments: Instrument[]
  instrument: Instrument | undefined
  symbol: string
}

export function InstrumentField({ instruments, instrument, symbol }: InstrumentFieldProps) {
  const store = useDraftStore()
  const options = Object.fromEntries(instruments.map(item => [item.symbol, item.name]))

  function changeSymbol(nextSymbol: string) {
    const next = instruments.find(item => item.symbol === nextSymbol)
    if (next) store.setState(draft => draftForInstrument(draft, instrument, next))
  }

  return (
    <Field label="종목" htmlFor="symbol">
      <Select id="symbol" label="종목" options={options} value={symbol} onChange={changeSymbol} />
    </Field>
  )
}
