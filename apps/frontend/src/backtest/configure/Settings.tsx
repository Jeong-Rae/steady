import './Settings.css'
import { useState } from 'react'
import { Play, RotateCcw, SlidersHorizontal, ChevronDown } from 'lucide-react'
import { Button } from '../../s3d/Button'
import { Select } from '../../s3d/Select'
import { amount, dateText, defaults, strategies, type Conditions } from '../model'

function periodStart(end: string, months: number) {
  const d = new Date(end)
  d.setUTCDate(d.getUTCDate() + 1)
  const day = d.getUTCDate()
  d.setUTCMonth(d.getUTCMonth() - months, 1)
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()
  d.setUTCDate(Math.min(day, last))
  return d.toISOString().slice(0, 10)
}

export function Settings({ pending, run }: { pending: boolean; run: (value: Conditions) => void }) {
  const [draft, set] = useState(defaults)
  const [editingCash, editCash] = useState(false)
  const [expanded, expand] = useState(false)
  const sma = draft.strategy === 'SMA_CROSSOVER'
  const invalid =
    sma && !!draft.shortPeriod && !!draft.longPeriod && draft.shortPeriod >= draft.longPeriod
  const update = (patch: Partial<Conditions>) => set({ ...draft, ...patch })
  return (
    <aside className="panel settings" data-open={expanded}>
      <div className="row">
        <h2>
          <SlidersHorizontal size={21} />
          백테스트 설정
        </h2>
        <Button
          className="reset"
          aria-label="설정 초기화"
          title="설정 초기화"
          onClick={() => set(defaults)}
        >
          <RotateCcw size={18} />
        </Button>
        <Button
          appearance="soft"
          className="toggle"
          aria-expanded={expanded}
          aria-controls="config"
          onClick={() => expand(!expanded)}
        >
          {expanded ? '접기' : '조건 변경'}
          <ChevronDown size={16} />
        </Button>
      </div>
      <form
        id="config"
        onSubmit={(e) => {
          e.preventDefault()
          if (invalid || pending) return
          const { shortPeriod, longPeriod, ...common } = draft
          run(sma ? draft : common)
          expand(false)
          if (expanded) window.scrollTo(0, 0)
        }}
      >
        <div className="field">
          <span>종목</span>
          <div className="stock">
            <span className="samsung">SAMSUNG</span>삼성전자 <small>005930</small>
          </div>
        </div>
        <div className="field">
          <span>투자 전략</span>
          <Select
            label="투자 전략"
            options={strategies}
            value={draft.strategy}
            onChange={(strategy) => update({ strategy })}
          />
        </div>
        {sma ? (
          <>
            <div className="pair">
              {(['shortPeriod', 'longPeriod'] as const).map((key, i) => (
                <label key={key} className="field">
                  {i ? '장기 이동평균' : '단기 이동평균'}
                  <span className="input">
                    <input
                      type="number"
                      inputMode="numeric"
                      required
                      min={1}
                      value={draft[key] ?? ''}
                      onChange={(e) => update({ [key]: e.target.valueAsNumber || undefined })}
                    />
                    일
                  </span>
                </label>
              ))}
            </div>
            {invalid ? <p role="alert">단기 기간을 장기 기간보다 짧게 입력해 주세요.</p> : null}
          </>
        ) : (
          <p>첫 거래일 시가에 매수해 마지막 날까지 보유해요.</p>
        )}
        <div className="field">
          <span>투자 기간</span>
          <div className="presets">
            {[3, 6, 12, 36].map((months) => {
              const start = draft.end ? periodStart(draft.end, months) : ''
              return (
                <button
                  key={months}
                  type="button"
                  disabled={!start || start < '2021-12-20'}
                  aria-pressed={start === draft.start}
                  onClick={() => update({ start })}
                >
                  {months < 12 ? months + '개월' : months / 12 + '년'}
                </button>
              )
            })}
          </div>
          <div className="dates">
            {(['start', 'end'] as const).map((key, i) => (
              <label className="date" key={key}>
                <input
                  type="date"
                  aria-label={i ? '종료일' : '시작일'}
                  required
                  min={i ? draft.start : '2021-12-20'}
                  max={i ? '2026-12-17' : draft.end}
                  value={draft[key]}
                  onChange={(e) => update({ [key]: e.target.value })}
                />
                <span aria-hidden="true">{dateText(draft[key])}</span>
              </label>
            ))}
          </div>
        </div>
        <label className="field">
          초기 투자금
          <span className="input">
            <input
              inputMode="numeric"
              required
              onBlur={() => editCash(false)}
              value={
                draft.initialCash ? (editingCash ? draft.initialCash : amount(draft.initialCash)) : ''
              }
              onChange={(e) => {
                editCash(true)
                const digits = e.target.value.replace(/,/g, '')
                if (!/^\d*$/.test(digits)) return
                const value = Number(digits)
                if (Number.isSafeInteger(value) && value >= 0) update({ initialCash: value })
              }}
            />
            원
          </span>
        </label>
        {draft.initialCash > 1e12 ? (
          <p role="alert">초기 투자금은 1조 원까지 입력할 수 있어요.</p>
        ) : null}
        <Button
          appearance="fill"
          type="submit"
          disabled={pending || invalid || draft.initialCash > 1e12}
        >
          <Play size={17} fill="currentColor" />
          {pending ? '계산 중…' : '백테스트 실행'}
        </Button>
      </form>
    </aside>
  )
}
