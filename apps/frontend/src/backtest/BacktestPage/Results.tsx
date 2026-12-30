import { useMemo, useState } from 'react'
import { Select } from '~/Select'
import { UnitInput } from '~/UnitInput'
import { DisplayCurrency } from '../displayCurrency'
import { FailureNotice } from '../FailureNotice'
import styles from './Results.module.css'
import { Button } from '~/Button'
import { type BacktestFailure, editActions, type Action, type EditSettings, type Warmup } from '../failure'
import { PerformanceChart, Valuation } from '../performance'
import { Trades, TradeSummary } from '../trades'
import { RetryButton } from '../run'
import type { Conditions } from '../conditions'
import type { Currency } from '../result'
import type { Instrument } from '../instruments'

type ResultsProps = {
  request: Conditions
  instrument: Instrument | undefined
  pending: boolean
  onRetry: () => void
  onEdit: EditSettings
  resultCurrency: Currency | undefined
}

export function Results({ request, instrument, resultCurrency, pending, onRetry, onEdit }: ResultsProps) {
  const source = resultCurrency ?? instrument?.currency
  const [selected, select] = useState<Currency>()
  const [rate, setRate] = useState('')
  const currency = selected ?? source
  const converting = currency && currency !== source
  const wonPerDollar = Number(rate)
  const display = useMemo(() => {
    if (!converting || !currency || !Number.isFinite(wonPerDollar) || wonPerDollar <= 0) return null
    return { currency, wonPerDollar }
  }, [converting, currency, wonPerDollar])

  return (
    <DisplayCurrency value={display}>
      <PerformanceChart
        currencyControls={currency && (
          <div className={styles.exchange}>
            표시 통화
            <Select label="표시 통화" options={{ KRW: '원', USD: '달러' }} value={currency} onChange={select} />
            {converting && (
              <label>
                1달러 =
                <UnitInput unit="원" aria-label="달러당 원화 환율" inputMode="decimal" value={rate}
                  onChange={event => {
                    if (/^\d{0,8}(\.\d{0,6})?$/.test(event.target.value)) setRate(event.target.value)
                  }} />
              </label>
            )}
            {converting && !display && <output>0보다 큰 환율을 입력하면 환산돼요.</output>}
          </div>
        )}
        request={request}
        instrument={instrument}
        resultCurrency={resultCurrency}
        pending={pending}
        errorFallback={error => <BacktestError error={error} onRetry={onRetry} onEdit={onEdit} />}
      />
      <Trades request={request} pending={pending} />
      <TradeSummary className={styles['trade-summary']} request={request} pending={pending} />
      <Valuation className={styles.valuation} request={request} pending={pending} />
    </DisplayCurrency>
  )
}

function BacktestError({ error: failure, onRetry, onEdit }: Pick<ResultsProps, 'onRetry' | 'onEdit'> & { error: BacktestFailure }) {
  const guidance = failure.guidance
  if (typeof guidance === 'object') return <WarmupNotice warmup={guidance} onEdit={onEdit} />

  return (
    <FailureNotice
      title="백테스트를 완료하지 못했어요."
      description={
        <>
          <p>{failure.message}</p>
          {guidance && <p>{guidance}</p>}
        </>
      }
      action={<FailureActionButton action={failure.action} onRetry={onRetry} onEdit={onEdit} />}
    />
  )
}

const startDateFormat = new Intl.DateTimeFormat('ko-KR', {
  year: '2-digit', month: 'long', day: 'numeric', timeZone: 'UTC',
})

function WarmupNotice({ warmup, onEdit }: { warmup: Warmup; onEdit: EditSettings }) {
  const { requiredDays, availableDays, earliestStart, canShorten } = warmup
  const changeDates = !earliestStart && !canShorten
  return (
    <FailureNotice
      title="이동평균을 계산할 수 없어요."
      description={
        <>
          <p>시작일 전 일봉은 {availableDays}개예요. 최소 {requiredDays}개가 필요해요.</p>
          {earliestStart && <p>{requiredDays}일 이동평균을 유지하려면 <strong>{startDateFormat.format(new Date(earliestStart))}</strong>부터 시작할 수 있어요.</p>}
          {canShorten && <p>시작일을 그대로 두려면 장기 이동평균을 <strong>{availableDays}일&nbsp;이하</strong>로 줄여 주세요.</p>}
          {changeDates && <p><strong>시작일과 종료일</strong>을 더 늦은 날짜로 변경해 주세요.</p>}
          {!canShorten && <p>시작일을 그대로 두려면 <strong>매수 후 보유</strong> 전략을 선택해 주세요.</p>}
        </>
      }
      action={
        <>
          {earliestStart && (
            <Button variant="weak" onClick={() => onEdit('DELAY_START', warmup)}>시작일 수정</Button>
          )}
          {canShorten && (
            <Button variant="weak" onClick={() => onEdit('EDIT_PERIODS', warmup)}>장기 이동평균 수정</Button>
          )}
          {changeDates && <Button variant="weak" onClick={() => onEdit('EDIT_DATES')}>투자 기간 수정</Button>}
          {!canShorten && <Button variant="weak" onClick={() => onEdit('EDIT_STRATEGY')}>투자 전략 변경</Button>}
        </>
      }
    />
  )
}

function FailureActionButton({ action, onRetry, onEdit }: Pick<ResultsProps, 'onRetry' | 'onEdit'> & { action: Action }) {
  switch (action) {
    case 'RETRY':
      return <RetryButton onRetry={onRetry} />
    case 'RELOAD':
      return <Button variant="weak" onClick={() => window.location.reload()}>새로고침</Button>
    default:
      return <Button variant="weak" onClick={() => onEdit(action)}>{editActions[action]}</Button>
  }
}
