import { useMoneyFormats } from '@/backtest/displayCurrency'
import { InvestmentResultBoundary } from '@/backtest/run'
import type { InvestmentConditions } from '@/backtest/conditions'
import { List } from '@/s3d/List'
import { ScrollArea } from '@/s3d/ScrollArea'
import { Panel } from '@/backtest/Panel'
import { amount, dateText, format, percentageText, type MoneyFormatter } from '@/backtest/format'
import type { InvestmentResult } from '@/backtest/result'
import { ValueRange } from '@/backtest/ValueRange'
import { summarizeTrades } from '@/backtest/trades/summarizeTrades'
import styles from '@/backtest/trades/TradeSummary/TradeSummary.module.css'

type Stats = ReturnType<typeof summarizeTrades>
type TradeSummaryProps = { className?: string; request: InvestmentConditions; pending: boolean }

export function TradeSummary({ className = '', request, pending }: TradeSummaryProps) {
  return (
    <Panel className={`${styles['trade-summary']} ${className}`} title="거래 요약">
      <div className={styles.body}>
        <ScrollArea label="거래 통계" hideScrollbar scrollFog>
          <InvestmentResultBoundary
            request={request}
            pending={pending}
            placeholder={<TradeStats request={request} />}
          >
            {result => <TradeStats result={result} request={request} />}
          </InvestmentResultBoundary>
        </ScrollArea>
      </div>
    </Panel>
  )
}

type TradeStatsProps = { result?: InvestmentResult; request: InvestmentConditions }

function TradeStats({ result, request }: TradeStatsProps) {
  const money = useMoneyFormats(result?.currency ?? 'KRW')
  const stats = result && {
    ...summarizeTrades(result, request.initialCash),
    money,
    formatTradingDate: (index: number) => index < 0 ? '시작 시점' : dateText(result.series[index].candle.date),
  }
  return (
    <div className={styles.experience}>
      <div>
        <h3>
          매일 손익
          {stats && <small>{amount(stats.days)}거래일 중 변동 없음 {amount(stats.flat)}일</small>}
        </h3>
        {stats && <DailyProfit gain={stats.gain} loss={stats.loss} days={stats.days} formatTradingDate={stats.formatTradingDate} formatProfit={stats.money.dailyProfit} />}
      </div>
      <div>
        <h3>{request.recurringContribution ? '누적 원금과 비교' : '시작 투자금과 비교'}</h3>
        {stats && <PrincipalComparison below={stats.below} above={stats.above} days={stats.days} />}
        <h3>최대 하락과 회복</h3>
        {stats && <Drawdown drop={stats.drop} formatTradingDate={stats.formatTradingDate} />}
      </div>
      <div>
        <h3>주식 보유</h3>
        {stats && <HoldingPeriod held={stats.held} days={stats.days} />}
      </div>
      <div>
        <h3>거래 가격 범위와 평균</h3>
        {stats && <ExecutionPrices buy={stats.buy} sell={stats.sell} formatPrice={stats.money.executionPrice} />}
      </div>
    </div>
  )
}

function dayShare(count: number, days: number) {
  return percentageText(days ? count / days : undefined, { format: format.dayShare })
}

function averageDays(days?: number) {
  return days == null ? '-' : days.toLocaleString('ko-KR', { maximumFractionDigits: 1 }) + '일'
}

type TradingDate = { formatTradingDate: (index: number) => string }

function DailyProfit({ loss, gain, days, formatTradingDate, formatProfit }: Pick<Stats, 'loss' | 'gain' | 'days'> & TradingDate & { formatProfit: MoneyFormatter }) {
  const profitText = (value?: number) => formatProfit(value).text
  const streaks = [
    { label: '손실', longest: loss.longest },
    { label: '수익', longest: gain.longest },
  ]
  return (
    <>
      <div className={styles.comparisons}>
        <div className={styles.comparison}>
          <span></span><span>손실 {dayShare(loss.days, days)}</span><span></span><span>수익 {dayShare(gain.days, days)}</span>
        </div>
        <Comparison label="일수" left={loss.days} right={gain.days} />
        <Comparison label="하루 평균" left={loss.average} right={gain.average} formatValue={profitText} />
        <Comparison label="하루 최대" left={loss.extreme} right={gain.extreme} formatValue={profitText} />
        <Comparison label="최장 연속" left={loss.longest.days} right={gain.longest.days} />
      </div>
      <details open>
        <summary>연속 손익 구간</summary>
        <List.Group compact>
          {streaks.map(({ label, longest }) => (
            <List.Row
              key={label}
              title={longest.days ? `${label} ${formatTradingDate(longest.start)} ~ ${formatTradingDate(longest.end)}` : label}
              right={longest.days ? profitText(longest.total) : '-'}
            />
          ))}
        </List.Group>
      </details>
    </>
  )
}

function tradingDaysText(days?: number) {
  return days == null ? '-' : amount(days) + '일'
}

function Comparison({ label, left, right, formatValue = tradingDaysText }: {
  label: string; left?: number; right?: number; formatValue?: (value?: number) => string
}) {
  const max = Math.max(Math.abs(left ?? 0), right ?? 0, 1)
  const width = (n = 0) => Math.abs(n) / max * 50 + '%'
  return (
    <div className={styles.comparison}>
      <span>{label}</span>
      <span className="down">{formatValue(left)}</span>
      <span className={styles['comparison-track']} aria-hidden="true">
        <i style={{ width: width(left) }} />
        <i style={{ width: width(right) }} />
      </span>
      <span className="up">{formatValue(right)}</span>
    </div>
  )
}

function PrincipalComparison({ below, above, days }: Pick<Stats, 'below' | 'above' | 'days'>) {
  return (
    <>
      <div className={styles.row}>
        <span>적은 날 {amount(below)}일 ({dayShare(below, days)})</span>
        <span>많은 날 {amount(above)}일 ({dayShare(above, days)})</span>
      </div>
      <div className={styles.row}><span>같은 날</span>{amount(days - above - below)}일</div>
    </>
  )
}

function Drawdown({ drop, formatTradingDate }: Pick<Stats, 'drop'> & TradingDate) {
  const recovery = !drop ? '-' : drop.end < 0
    ? '미회복 · ' + amount(drop.days) + '일 경과'
    : amount(drop.days) + '일'
  return (
    <>
      <div className={styles.row}>
        <span>고점에서 저점까지</span>{drop ? amount(drop.low - drop.start) + '일' : '-'}
      </div>
      {drop && <small>{formatTradingDate(drop.start)} ~ {formatTradingDate(drop.low)}</small>}
      <div className={styles.row}>
        <span>저점에서 회복까지</span>
        {recovery}
      </div>
      {drop && drop.end >= 0 && <small>{formatTradingDate(drop.low)} ~ {formatTradingDate(drop.end)}</small>}
    </>
  )
}

function HoldingPeriod({ held, days }: Pick<Stats, 'held' | 'days'>) {
  const period = held.completed
  return (
    <>
      <div className={styles.row}>
        <span>보유 {amount(held.days)}일 ({dayShare(held.days, days)})</span>
        <span>현금만 {amount(days - held.days)}일 ({dayShare(days - held.days, days)})</span>
      </div>
      <div className={styles['holding-track']}><i style={{ width: days ? held.days / days * 100 + '%' : '0%' }} /></div>
      <div className={styles.row}>
        <span>평균 보유 기간</span>
        {averageDays(period?.average)}
      </div>
      {period && <div className={styles.row}><span>최단 {amount(period.min)}일</span>최장 {amount(period.max)}일</div>}
      {held.ongoing > 0 && <div className={styles.row}><span>마지막 거래일 기준 보유 중</span>{amount(held.ongoing)}일</div>}
    </>
  )
}

function ExecutionPrices({ buy, sell, formatPrice }: Pick<Stats, 'buy' | 'sell'> & { formatPrice: MoneyFormatter }) {
  return (
    <>
      <div className={styles['value-ranges']}>
        <ValueRange label={'매수 ' + amount(buy.count) + '회'} formatValue={formatPrice} range={buy.range} />
        <ValueRange label={'매도 ' + amount(sell.count) + '회'} formatValue={formatPrice} range={sell.range} />
      </div>
      <div className={styles.row}>
        <span>평균 매수가 {formatPrice(buy.range?.value).text}</span>
        <span>평균 매도가 {formatPrice(sell.range?.value).text}</span>
      </div>
    </>
  )
}
