import { useStore } from 'zustand'
import { TextField } from '@/s3d/TextField'
import { useDraftStore } from '@/backtest/run/draft'

export function ExchangeRateField() {
  const store = useDraftStore()
  const rate = useStore(store, draft => draft.rate)
  const invalid = !(Number(rate) > 0)

  function editRate(value: string) {
    if (/^\d{0,8}(\.\d{0,6})?$/.test(value)) store.setState({ rate: value })
  }

  return (
    <TextField
      id="exchangeRate"
      label="1달러"
      suffix="원"
      aria-label="달러당 원화 환율"
      inputMode="decimal"
      value={rate}
      aria-invalid={invalid}
      help={invalid && <span role="alert">0보다 큰 환율을 입력해 주세요.</span>}
      onChange={event => editRate(event.target.value)}
    />
  )
}
