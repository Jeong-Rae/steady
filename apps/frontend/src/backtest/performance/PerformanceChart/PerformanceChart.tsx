import { Numeral } from '~/Numeral'
import './PerformanceChart.css'
import { ChartTabs } from '../ChartTabs'
import { strategies, type Conditions } from '../../conditions'
import { dateText, amount } from '../../format'
import type { Result } from '../../result'

type PerformanceChartProps = { request: Conditions; result: Result }

export function PerformanceChart({ request, result }: PerformanceChartProps) {
  return (
    <section className="panel performance-chart">
      <div className="row">
        <h2>
          삼성전자 <small className="numeral">{request.symbol}</small>
        </h2>
      </div>
      <div className="criteria">
        <Numeral>{dateText(request.start)}</Numeral> ~ <Numeral>{dateText(request.end)}</Numeral>
        {' · '}{strategies[request.strategy]}
        {request.shortPeriod ? (
          <>
            {' '}<Numeral>{request.shortPeriod}</Numeral>일 / <Numeral>{request.longPeriod}</Numeral>일
          </>
        ) : null}
        {' · '}<Numeral>{amount(request.initialCash)}</Numeral>원
      </div>
      <ChartTabs result={result} initial={request.initialCash} />
    </section>
  )
}
