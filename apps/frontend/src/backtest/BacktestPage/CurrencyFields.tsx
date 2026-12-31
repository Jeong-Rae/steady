import { Field } from '~/Field'
import { Select } from '~/Select'
import { TextField } from '~/TextField'
import type { Currency } from '../result'
import styles from './CurrencyFields.module.css'

type CurrencyFieldsProps = {
  currency: Currency
  onSelect: (currency: Currency) => void
  converting: boolean
  validRate: boolean
  rate: string
  onRateChange: (rate: string) => void
}

export function CurrencyFields({ currency, onSelect, converting, validRate, rate, onRateChange }: CurrencyFieldsProps) {
  function editRate(input: string) {
    if (/^\d{0,8}(\.\d{0,6})?$/.test(input)) onRateChange(input)
  }

  return (
    <div className={styles.exchange}>
      <Field label="표시 통화" htmlFor="currency">
        <Select id="currency" label="표시 통화" options={{ KRW: '원', USD: '달러' }} value={currency} onChange={onSelect} />
      </Field>
      {converting && (
        <TextField
          label="1달러 ="
          aria-label="달러당 원화 환율"
          suffix="원"
          inputMode="decimal"
          value={rate}
          onChange={event => editRate(event.target.value)}
          aria-invalid={rate !== '' && !validRate}
          help={validRate ? undefined : '0보다 큰 환율을 입력하면 환산돼요.'}
        />
      )}
    </div>
  )
}
