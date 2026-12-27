import { Numeral } from '~/Numeral'
import controls from '~/control.module.css'
import { pick } from 'es-toolkit'
import { useStore } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import { useDraftStore } from '../draft'
import { Button } from '~/Button'
import { dateText, type Conditions } from '../../model'

const firstDate = '2021-12-20'

function periodStart(end: string, months: number) {
  const d = new Date(end)
  d.setUTCDate(d.getUTCDate() + 1)
  const day = d.getUTCDate()
  d.setUTCMonth(d.getUTCMonth() - months, 1)
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()
  d.setUTCDate(Math.min(day, last))
  return d.toISOString().slice(0, 10)
}

type Dates = Pick<Conditions, 'start' | 'end'>
type PeriodProps = { dates: Dates; update: (patch: Partial<Dates>) => void }

function PeriodButton({ dates, update, months }: PeriodProps & { months: number }) {
  const start = dates.end ? periodStart(dates.end, months) : ''
  return (
    <Button
      appearance="soft"
      disabled={!start || start < firstDate}
      aria-pressed={start === dates.start}
      onClick={() => update({ start })}
    >
      <span>
        <Numeral>{months < 12 ? months : months / 12}</Numeral>
        {months < 12 ? '개월' : '년'}
      </span>
    </Button>
  )
}

export function PeriodField() {
  const store = useDraftStore()
  const dates = useStore(store, useShallow(state => pick(state, ['start', 'end'])))
  const update = store.setState
  return (
    <div className="field">
      <span>투자 기간</span>
      <div className="presets">
        {[3, 6, 12, 36].map((months) => (
          <PeriodButton key={months} months={months} dates={dates} update={update} />
        ))}
      </div>
      <div className="dates">
        {(['start', 'end'] as const).map((key, i) => (
          <label className="date" key={key}>
            <input
              className={controls.field}
              type="date"
              aria-label={i ? '종료일' : '시작일'}
              required
              min={i ? dates.start : firstDate}
              max={i ? '2026-12-17' : dates.end}
              value={dates[key]}
              onChange={(e) => update({ [key]: e.target.value })}
            />
            <span className="numeral" aria-hidden="true">{dateText(dates[key])}</span>
          </label>
        ))}
      </div>
    </div>
  )
}
