import fieldStyles from '../field.module.css'
import { Field } from '~/Field'
import { useBooleanState } from 'react-simplikit'
import { useStore } from 'zustand'
import { cashIn, maxInitialCash, useDraftStore, validCash } from '../draft'
import { CurrencyControl } from './CurrencyControl'
import { ExchangeRateField } from './ExchangeRateField'
import { Input } from '~/Input'
import { amount, moneyUnit } from '../../format'
import type { Currency } from '../../result'

export function InitialCashField({ currency: source }: { currency: Currency }) {
  const store = useDraftStore()
  const currency = useStore(store, draft => draft.currency)
  const validRate = useStore(store, draft => Number(draft.rate) > 0)
  const cash = useStore(store, draft => cashIn(draft, draft.currency))
  const submittedCash = useStore(store, draft => cashIn(draft, source))
  const [editingCash, { setTrue: startEditing, setFalse: stopEditing }] = useBooleanState()
  const converting = currency !== source
  const invalidCash = !validCash(cash, currency) || !validCash(submittedCash, source)

  const showCashError = validRate && invalidCash && (converting || cash > 0)
  const limit = currency === 'USD' ? '최대 10만 달러' : '최대 1억 원'

  function editCash(input: string) {
    const digits = input.replaceAll(',', '')
    if (!/^\d*$/.test(digits)) return
    const value = Number(digits)
    if (value > maxInitialCash[currency]) return
    startEditing()
    store.setState({ initialCash: value, cashCurrency: currency })
  }

  return (
    <>
      <Field
        className={fieldStyles.section}
        label="초기 투자금"
        htmlFor="initialCash"
        help={showCashError ? <span role="alert">환산 후 1원~1억 원, 1달러~10만 달러 범위로 입력해 주세요.</span> : limit}
      >
        <CurrencyControl>
          <Input
            id="initialCash"
            inputMode="numeric"
            suffix={moneyUnit(currency)}
            required
            aria-invalid={showCashError}
            aria-describedby="initialCash-help"
            onBlur={stopEditing}
            value={cash ? (editingCash ? cash : amount(cash)) : ''}
            onChange={event => editCash(event.target.value)}
          />
        </CurrencyControl>
      </Field>
      {converting && <ExchangeRateField />}
    </>
  )
}
