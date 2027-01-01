import { CashInput } from '@/backtest/run/CashInput'
import fieldStyles from '@/backtest/run/field.module.css'
import { Field } from '@/s3d/Field'
import { useStore } from 'zustand'
import { useDraftStore } from '@/backtest/run/draft'
import { CurrencyControl } from '@/backtest/run/InitialCashField/CurrencyControl'

export function InitialCashField() {
  const store = useDraftStore()
  const currency = useStore(store, draft => draft.currency)
  const cash = useStore(store, draft => draft.initialCash)
  const recurring = useStore(store, draft => !!draft.recurringContribution)
  const limit = currency === 'USD' ? '최대 10만 달러' : '최대 1억 원'
  const hint = recurring ? '비워 두면 정기 납입만으로 시작해요.' : limit

  return (
    <Field className={fieldStyles.section} label="시작 투자금" htmlFor="initialCash" help={hint}>
      <CurrencyControl>
        <CashInput
          id="initialCash"
          cash={cash}
          currency={currency}
          required={!recurring}
          onEdit={initialCash => store.setState({ initialCash })}
        />
      </CurrencyControl>
    </Field>
  )
}
