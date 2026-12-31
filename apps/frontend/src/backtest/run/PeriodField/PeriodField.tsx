import { StartPeriodDateField, EndPeriodDateField } from '@/backtest/run/PeriodField/PeriodDateField'
import { PeriodPresets } from '@/backtest/run/PeriodField/PeriodPresets'
import fieldStyles from '@/backtest/run/field.module.css'
import { pick } from 'es-toolkit'
import { useStore } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import { dateRangeError, useDraftStore } from '@/backtest/run/draft'
import type { TradingDates } from '@/backtest/instruments'

export function PeriodField({ range }: { range: TradingDates | undefined }) {
  const store = useDraftStore()
  const dates = useStore(store, useShallow(state => pick(state, ['start', 'end'])))
  if (!range) return null

  const error = dateRangeError(dates, range)
  const period = { dates, range, error }

  return (
    <>
      <PeriodPresets dates={dates} range={range} />
      <StartPeriodDateField {...period} />
      <EndPeriodDateField {...period} />
      {error && <p className={fieldStyles.hint} id="period-error" role="alert">{error.message}</p>}
    </>
  )
}
