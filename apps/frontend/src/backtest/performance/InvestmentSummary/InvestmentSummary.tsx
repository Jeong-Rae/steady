import { useMemo, useState, type ReactNode } from 'react'
import { useStore } from 'zustand'
import { useDraftStore } from '@/backtest/run/draft'
import { overlay } from 'overlay-kit'
import { useVisualViewport } from 'react-simplikit'
import { BottomSheet } from '@/s3d/BottomSheet'
import { Button } from '@/s3d/Button'
import { ScrollArea } from '@/s3d/ScrollArea'
import { SegmentedControl } from '@/s3d/SegmentedControl'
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

export function InvestmentSummary(props: Props) {
  const currency = useStore(useDraftStore(), draft => draft.currency)
  return <SummaryPanel key={currency} currency={currency} {...props} />
}

function SummaryPanel({ className = '', request, pending, currency }: Props & { currency: Currency }) {
  const [unit, setUnit] = useState(currency)
  const actions = <SummaryCurrency unit={unit} onChange={setUnit} />
  return (
    <Panel className={styles.summary + ' ' + className} title="투자 결과 요약" actions={actions}>
      <ScrollArea label="투자 성과 지표" scrollFog>
        <InvestmentResultBoundary
          request={request}
          pending={pending}
          placeholder={<Summary request={request} pending={pending} unit={unit} />}
        >
          {result => <Summary result={result} request={request} pending={pending} unit={unit} />}
        </InvestmentResultBoundary>
      </ScrollArea>
    </Panel>
  )
}

function SummaryCurrency({ unit, onChange }: { unit: Currency; onChange: (unit: Currency) => void }) {
  return (
    <SegmentedControl aria-label="요약 표시 통화" value={unit} onChange={value => {
      if (value === 'USD' || value === 'KRW') onChange(value)
    }}>
      <SegmentedControl.Item value="USD" aria-label="달러로 표시">$</SegmentedControl.Item>
      <SegmentedControl.Item value="KRW" aria-label="원으로 표시">원</SegmentedControl.Item>
    </SegmentedControl>
  )
}

function direction(value?: number) {
  return !value ? 'flat' : value > 0 ? 'up' : 'down'
}

function Summary({ result, request, pending, unit }: Props & { result?: InvestmentResult; unit: Currency }) {
  const { viewport } = useVisualViewport()
  const mobile = (viewport?.width ?? window.innerWidth) <= 960
  const money = useMoneyFormats(result, unit)
  const initial = request.initialCash
  const data = useMemo(() => result && investmentBreakdown(result, initial), [result, initial])
  const last = result?.series.at(-1)
  const label = last && pending ? dateText(last.candle.date) + ' 기준 자산' : pending ? '마감 자산' : '최종 자산'
  const detail = { mobile, pending: pending || !data }
  const principal = <Metric label={request.recurringContribution ? '누적 원금' : '투자 원금'}>
    <Money value={money.equity(data?.principal)} />
  </Metric>
  const depth = <Metric label="최고점 대비 최대 하락률">
    <span className={result?.maxDrawdown ? 'down' : 'flat'}>
      <Percentage ratio={result && -result.maxDrawdown} format={format.drawdown} />
    </span>
  </Metric>
  return (
    <div className={styles.content}>
      <div className={styles.hero} aria-live="polite" aria-atomic="true">
        <div>{dateText(request.start)} ~ {dateText(request.end)}</div>
        <dl aria-label="자산 금액">
          <dt>{label}</dt>
          <dd><Money value={money.equity(data?.equity)} unitClassName={styles.unit} /></dd>
        </dl>
        <div className={direction(data?.profit)}>
          <Money value={money.profit(data?.profit)} />
          {result && <> (<Percentage ratio={result.cumulativeReturn} format={format.returnRate} />)</>}
        </div>
      </div>
      <dl className={styles.rows}>
        {principal}
        {depth}
      </dl>
      {(mobile || data) && (
        <div className={styles.details}>
          <Detail title="자산 구성" {...detail}>
            {request.recurringContribution && <>
              <Metric label="시작 투자금"><Money value={money.equity(initial)} /></Metric>
              <Metric label="추가 납입금"><Money value={money.equity(data && data.principal - initial)} /></Metric>
            </>}
            <Metric label="보유 주식"><Money value={money.equity(data?.stock)} /></Metric>
            <Metric label="보유 현금"><Money value={money.equity(data?.cash)} /></Metric>
            {data?.stockShare != null && <Allocation stock={data.stockShare} />}
          </Detail>
          <Detail title="투자 손익 상세" {...detail}>
            <Metric label="실현 손익"><span className={direction(data?.realized)}><Money value={money.profit(data?.realized)} /></span></Metric>
            <Metric label="평가 손익"><span className={direction(data?.unrealized)}><Money value={money.profit(data?.unrealized)} /></span></Metric>
          </Detail>
          <Detail title="수익률과 위험" {...detail}>
            <Metric label="기간 수익률">
              <span className={direction(result?.cumulativeReturn)}><Percentage ratio={result?.cumulativeReturn} format={format.returnRate} /></span>
            </Metric>
            {mobile && depth}
            <Metric label="고점부터 저점까지">{data?.drop ? data.drop.low - data.drop.start + '거래일' : '-'}</Metric>
            <Metric label="저점부터 회복까지">{recovery(data?.drop)}</Metric>
          </Detail>
        </div>
      )}
    </div>
  )
}

function recovery(drop: ReturnType<typeof investmentBreakdown>['drop']) {
  if (!drop) return '-'
  return drop.end < 0 ? '미회복 · ' + drop.days + '거래일 경과' : drop.days + '거래일'
}

function Metric({ label, children }: { label: string; children: ReactNode }) {
  return <div className={styles.metric}><dt>{label}</dt><dd>{children}</dd></div>
}

function Allocation({ stock }: { stock: number }) {
  return (
    <div className={styles.allocation} style={{ backgroundSize: stock * 100 + '% 7px' }}>
      <dt>주식 <Percentage ratio={stock} round={2} /></dt>
      <dd>현금 <Percentage ratio={1 - stock} round={2} /></dd>
    </div>
  )
}

type DetailProps = { title: string; children: ReactNode; mobile: boolean; pending: boolean }

function Detail({ title, children, mobile, pending }: DetailProps) {
  const content = <dl className={styles.rows}>{children}</dl>
  if (!mobile) return <section><h3>{title}</h3>{content}</section>
  return (
    <Button size="large" className={styles.trigger} disabled={pending} aria-haspopup="dialog"
      onClick={({ currentTarget }) => overlay.open(controller => (
        <BottomSheet controller={controller} trigger={currentTarget} title={title}>{content}</BottomSheet>
      ))}
    >
      {title} 보기<span aria-hidden="true">›</span>
    </Button>
  )
}
