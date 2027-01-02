import { useMoneyFormats } from '@/backtest/displayCurrency'
import { InvestmentResultBoundary } from '@/backtest/run'
import type { InvestmentConditions } from '@/backtest/conditions'
import { GridList } from '@/s3d/GridList'
import { TableRow } from '@/s3d/TableRow'
import { ScrollArea } from '@/s3d/ScrollArea'
import { Panel } from '@/backtest/Panel'
import { amount, dateText, format, percentageText, type MoneyFormatter } from '@/backtest/format'
import type { InvestmentResult } from '@/backtest/result'
import { ValueRange } from '@/backtest/ValueRange'
import { summarizeTrades } from '@/backtest/trades/summarizeTrades'
import styles from '@/backtest/trades/TradeSummary/TradeSummary.module.css'

type Stats = ReturnType<typeof summarizeTrades>
type TradeSummaryProps = { request: InvestmentConditions; pending: boolean }

export function TradeSummary({ request, pending }: TradeSummaryProps) {
  return (
    <Panel className={styles['trade-summary']} title="거래 요약">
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
  const money = useMoneyFormats(result)
  const stats = result && {
    ...summarizeTrades(result, request.initialCash),
    money,
    formatTradingDate: (index: number) => dateText(result.series[index].candle.date),
  }
  return (
    <GridList className={styles.experience}>
      <GridList.Item className={styles.daily}>
        <h3>
          매일 손익
          {stats && <small>{amount(stats.days)}거래일 중 변동 없음 {amount(stats.flat)}일</small>}
        </h3>
        {stats && <DailyProfit gain={stats.gain} loss={stats.loss} days={stats.days} formatTradingDate={stats.formatTradingDate} formatProfit={stats.money.dailyProfit} />}
      </GridList.Item>
      <GridList.Item>
        <h3>{request.recurringContribution ? '누적 원금과 비교' : '시작 투자금과 비교'}</h3>
        {stats && <PrincipalComparison below={stats.below} above={stats.above} days={stats.days} />}
      </GridList.Item>
      <GridList.Item className={styles.prices}>
        <h3>거래 가격 범위와 평균</h3>
        {stats && <ExecutionPrices buy={stats.buy} sell={stats.sell} formatPrice={stats.money.executionPrice} />}
      </GridList.Item>
    </GridList>
  )
}

function dayShare(count: number, days: number) {
  return percentageText(days ? count / days : undefined, { format: format.dayShare })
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
        <dl>
          {streaks.map(({ label, longest }) => (
            <TableRow
              align="space-between"
              key={label}
              left={longest.days ? `${label} ${formatTradingDate(longest.start)} ~ ${formatTradingDate(longest.end)}` : label}
              right={longest.days ? profitText(longest.total) : '-'}
            />
          ))}
        </dl>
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
    <dl>
      <TableRow align="space-between" left="적은 날" right={`${amount(below)}일 (${dayShare(below, days)})`} />
      <TableRow align="space-between" left="많은 날" right={`${amount(above)}일 (${dayShare(above, days)})`} />
      <TableRow align="space-between" left="같은 날" right={amount(days - above - below) + '일'} />
    </dl>
  )
}

function ExecutionPrices({ buy, sell, formatPrice }: Pick<Stats, 'buy' | 'sell'> & { formatPrice: MoneyFormatter }) {
  return (
    <>
      <div className={styles['value-ranges']}>
        <ValueRange label={'매수 ' + amount(buy.count) + '회'} formatValue={formatPrice} range={buy.range} />
        <ValueRange label={'매도 ' + amount(sell.count) + '회'} formatValue={formatPrice} range={sell.range} />
      </div>
      <dl>
        <TableRow align="space-between" left="평균 매수가" right={formatPrice(buy.range?.value).text} />
        <TableRow align="space-between" left="평균 매도가" right={formatPrice(sell.range?.value).text} />
      </dl>
    </>
  )
}
