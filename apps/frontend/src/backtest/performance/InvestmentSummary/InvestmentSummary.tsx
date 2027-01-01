import { useMemo, useState, type ReactNode } from 'react'
import { useStore } from 'zustand'
import { useDraftStore } from '@/backtest/run/draft'
import { ScrollArea } from '@/s3d/ScrollArea'
import { CurrencySelector } from '@/backtest/CurrencySelector'
import { Panel } from '@/backtest/Panel'
import { Money } from '@/backtest/Money'
import { Percentage } from '@/backtest/Percentage'
import { useMoneyFormats } from '@/backtest/displayCurrency'
import { InvestmentResultBoundary } from '@/backtest/run'
import { dateText, format } from '@/backtest/format'
import type { InvestmentConditions } from '@/backtest/conditions'
import type { Currency, InvestmentResult } from '@/backtest/result'
import { investmentBreakdown } from './investmentBreakdown'
import styles from './InvestmentSummary.module.css'

type Props = { className?: string; request: InvestmentConditions; pending: boolean }

export function InvestmentSummary({ className = '', request, pending }: Props) {
  const currency = useStore(useDraftStore(), draft => draft.currency)
  const summary = { request, pending, currency }
  return (
    <Panel className={styles.summary + ' ' + className} title="투자 결과 요약">
      <ScrollArea label="투자 성과 지표" scrollFog>
        <InvestmentResultBoundary
          key={currency}
          request={request}
          pending={pending}
          placeholder={<Summary {...summary} />}
        >
          {result => <Summary result={result} {...summary} />}
        </InvestmentResultBoundary>
      </ScrollArea>
    </Panel>
  )
}

function direction(value?: number) {
  return !value ? 'flat' : value > 0 ? 'up' : 'down'
}

function Summary({ result, request, pending, currency }: Props & { result?: InvestmentResult; currency: Currency }) {
  const [unit, setUnit] = useState(currency)
  const money = useMoneyFormats(result, unit)
  const initial = request.initialCash
  const data = useMemo(() => result && investmentBreakdown(result, initial), [result, initial])
  const last = result?.series.at(-1)
  const label = pending && last ? dateText(last.candle.date) + ' 기준 자산' : pending ? '마감 자산' : '최종 자산'

  return (
    <div className={styles.content}>
      <div className={styles.hero}>
        <div>{dateText(request.start)} ~ {dateText(request.end)}</div>
        <div className={styles.balance}>
          <dl aria-label="자산 금액" aria-live="polite" aria-atomic="true">
            <dt>{label}</dt>
            <dd><Money value={money.equity(data?.equity)} unitClassName={styles.unit} /></dd>
          </dl>
          <CurrencySelector label="요약 표시 통화" value={unit} onChange={setUnit} />
        </div>
        <div className={direction(data?.profit)}>
          <Money value={money.profit(data?.profit)} />
          {result && <> (<Percentage ratio={result.cumulativeReturn} format={format.returnRate} />)</>}
        </div>
      </div>
      <dl className={styles.rows}>
        <Metric label={request.recurringContribution ? '누적 원금' : '투자 원금'}>
          <Money value={money.equity(data?.principal)} />
        </Metric>
        {request.recurringContribution && <>
          <Metric label="시작 투자금"><Money value={money.equity(result && initial)} /></Metric>
          <Metric label="추가 납입금"><Money value={money.equity(data && data.principal - initial)} /></Metric>
        </>}
      </dl>
      <section>
        <h3>투자 손익 상세</h3>
        <dl className={styles.rows}>
          <Metric label="실현 손익"><span className={direction(data?.realized)}><Money value={money.profit(data?.realized)} /></span></Metric>
          <Metric label="평가 손익"><span className={direction(data?.unrealized)}><Money value={money.profit(data?.unrealized)} /></span></Metric>
        </dl>
      </section>
      <section>
        <h3>수익률과 위험</h3>
        <dl className={styles.rows}>
          <Metric label="기간 수익률">
            <span className={direction(result?.cumulativeReturn)}><Percentage ratio={result?.cumulativeReturn} format={format.returnRate} /></span>
          </Metric>
          <Metric label="최대 하락률(MDD)" note="이전 고점에서 가장 크게 하락한 비율이에요. 추가 납입의 영향은 제외해요.">
            <span className={result?.maxDrawdown ? 'down' : 'flat'}>
              <Percentage ratio={result && -result.maxDrawdown} format={format.drawdown} />
            </span>
          </Metric>
          <DrawdownPeriods start={request.start} result={result} drop={data?.drop} />
        </dl>
      </section>
    </div>
  )
}

type PeriodProps = { start: string; result?: InvestmentResult; drop: ReturnType<typeof investmentBreakdown>['drop'] }

function DrawdownPeriods({ start, result, drop }: PeriodProps) {
  const series = result?.series
  const recovered = drop && drop.end >= 0
  const tradingDate = (index: number) => dateText(series?.[index]?.candle.date ?? start)
  const decline = drop && tradingDate(drop.start) + ' ~ ' + tradingDate(drop.low)
  const recovery = drop && series && tradingDate(drop.low) + ' ~ ' + tradingDate(recovered ? drop.end : series.length - 1)
  return (
    <>
      <Metric
        label="고점부터 저점까지"
        period={decline ?? '-'}
        note="최대 하락이 시작된 고점에서 저점까지 걸린 기간이에요."
      >
        {drop ? drop.low - drop.start + '거래일' : '-'}
      </Metric>
      <Metric
        label="저점부터 회복까지"
        period={recovery ?? '-'}
        note="저점 이후 이전 고점까지 회복하는 데 걸린 기간이에요. 미회복이면 마지막 거래일까지 세요."
      >
        {drop ? (recovered ? '' : '미회복 · ') + drop.days + '거래일' : '-'}
      </Metric>
    </>
  )
}

type MetricProps = { label: string; children: ReactNode; note?: string; period?: string }

function Metric({ label, children, note, period }: MetricProps) {
  return (
    <div className={styles.metric}>
      <dt>{label}</dt>
      <dd>{children}</dd>
      {note && <dd className={styles.note}>
        {period && <span>{period}</span>}
        {note}
      </dd>}
    </div>
  )
}
