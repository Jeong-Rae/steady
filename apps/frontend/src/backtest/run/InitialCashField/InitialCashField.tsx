import { CashInput } from '@/backtest/run/CashInput'
import fieldStyles from '@/backtest/run/field.module.css'
import { Field } from '@/s3d/Field'
import { useStore } from 'zustand'
import { cashIn, useDraftStore, validCash } from '@/backtest/run/draft'
import { CurrencyControl } from '@/backtest/run/InitialCashField/CurrencyControl'
import { ExchangeRateField } from '@/backtest/run/InitialCashField/ExchangeRateField'
import type { Currency } from '@/backtest/result'

export function InitialCashField({ currency: source }: { currency: Currency }) {
  const store = useDraftStore()
  const currency = useStore(store, draft => draft.currency)
  const validRate = useStore(store, draft => Number(draft.rate) > 0)
  const cash = useStore(store, draft => cashIn(draft, draft.currency))
  const submittedCash = useStore(store, draft => cashIn(draft, source))
  const recurring = useStore(store, draft => !!draft.recurringContribution)
  const skipInitial = useStore(store, draft => !!draft.recurringContribution && draft.initialCash === 0)
  const converting = currency !== source
  const invalidCash = !validCash(cash, currency) || !validCash(submittedCash, source)

  const showCashError = !skipInitial && validRate && invalidCash && (converting || cash > 0)
  const limit = currency === 'USD' ? '최대 10만 달러' : '최대 1억 원'
  const hint = recurring ? '비워 두면 정기 납입만으로 시작해요.' : limit

  return (
    <>
      <Field
        className={fieldStyles.section}
        label="시작 투자금"
        htmlFor="initialCash"
        help={showCashError ? <span role="alert">환산 후 1원~1억 원, 1달러~10만 달러 범위로 입력해 주세요.</span> : hint}
      >
        <CurrencyControl>
          <CashInput
            id="initialCash"
            cash={cash}
            currency={currency}
            invalid={showCashError}
            required={!recurring}
            onEdit={initialCash => store.setState({ initialCash, cashCurrency: currency })}
          />
        </CurrencyControl>
      </Field>
      {converting && <ExchangeRateField />}
    </>
  )
}
