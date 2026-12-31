import { Button } from '@/s3d/Button'
import { TextField } from '@/s3d/TextField'
import styles from '@/backtest/run/StrategyFields/StrategyFields.module.css'
import { useDraftStore } from '@/backtest/run/draft'

type MovingAverageFieldProps = {
  period: 'shortPeriod' | 'longPeriod'
  label: string
  days: number | undefined
  invalid: boolean
}

export function MovingAverageField({ period, label, days, invalid }: MovingAverageFieldProps) {
  const store = useDraftStore()

  function changeDays(value: number) {
    store.setState({ [period]: value || undefined })
  }

  return (
    <TextField
      label={label}
      id={period}
      suffix="일"
      inputMode="numeric"
      type="number"
      required
      min={1}
      aria-invalid={invalid}
      aria-describedby={invalid ? 'moving-average-period-error' : undefined}
      value={days ?? ''}
      onChange={event => changeDays(event.target.valueAsNumber)}
      actions={
        <fieldset aria-label={label + ' 기간 조절'} className={styles.adjustments}>
          <Button
            variant="weak"
            aria-label={label + ' 하루 줄이기'}
            disabled={days === undefined || days <= 1}
            onClick={() => changeDays((days ?? 1) - 1)}
          >
            −
          </Button>
          <Button
            variant="weak"
            aria-label={label + ' 하루 늘리기'}
            onClick={() => changeDays((days ?? 0) + 1)}
          >
            +
          </Button>
        </fieldset>
      }
    />
  )
}
