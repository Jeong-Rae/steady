import { PeriodDateField } from './PeriodDateField'
import { PeriodPresets } from './PeriodPresets'
import fieldStyles from '../field.module.css'
import { pick } from 'es-toolkit'
import { useStore } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import { dateRangeError, useDraftStore } from '../draft'
import type { TradingDates } from '../../instruments'

export function PeriodField({ range }: { range: TradingDates | undefined }) {
  const store = useDraftStore()
  const dates = useStore(store, useShallow(state => pick(state, ['start', 'end'])))
  if (!range) return null

  const error = dateRangeError(dates, range)
  return (
    <>
      <PeriodPresets dates={dates} range={range} />
      <PeriodDateField name="start" dates={dates} range={range} invalid={error?.start ?? false} />
      <PeriodDateField name="end" dates={dates} range={range} invalid={error?.end ?? false} />
      {error && <p className={fieldStyles.hint} id="period-error" role="alert">{error.message}</p>}
    </>
  )
}
