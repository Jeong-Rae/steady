import { InitialCashInput } from './InitialCashInput'
import fieldStyles from '../field.module.css'
import { Field } from '~/Field'
import { useStore } from 'zustand'
import { cashIn, useDraftStore, validCash } from '../draft'
import { CurrencyControl } from './CurrencyControl'
import { ExchangeRateField } from './ExchangeRateField'
import type { Currency } from '../../result'

export function InitialCashField({ currency: source }: { currency: Currency }) {
  const store = useDraftStore()
  const currency = useStore(store, draft => draft.currency)
  const validRate = useStore(store, draft => Number(draft.rate) > 0)
  const cash = useStore(store, draft => cashIn(draft, draft.currency))
  const submittedCash = useStore(store, draft => cashIn(draft, source))
  const converting = currency !== source
  const invalidCash = !validCash(cash, currency) || !validCash(submittedCash, source)

  const showCashError = validRate && invalidCash && (converting || cash > 0)
  const limit = currency === 'USD' ? '최대 10만 달러' : '최대 1억 원'

  return (
    <>
      <Field
        className={fieldStyles.section}
        label="초기 투자금"
        htmlFor="initialCash"
        help={showCashError ? <span role="alert">환산 후 1원~1억 원, 1달러~10만 달러 범위로 입력해 주세요.</span> : limit}
      >
        <CurrencyControl>
          <InitialCashInput cash={cash} currency={currency} invalid={showCashError} />
        </CurrencyControl>
      </Field>
      {converting && <ExchangeRateField />}
    </>
  )
}
