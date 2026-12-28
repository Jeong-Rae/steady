import { amount, dateText } from '../../format'
import type { Result } from '../../result'
import { ValueRange, won } from '../../ValueRange'
import { experience } from '../experience'
import './TradeSummary.css'

function Comparison({ label, left, right, money = false }: {
  label: string; left?: number; right?: number; money?: boolean
}) {
  const max = Math.max(Math.abs(left ?? 0), right ?? 0, 1)
  const width = (n = 0) => Math.abs(n) / max * 50 + '%'
  const display = (n?: number) => n == null ? '-' : money ? won(n, true) : amount(n) + '일'
  return (
    <div className="comparison">
      <span>{label}</span>
      <span className="down">{display(left)}</span>
      <span className="comparison-track" aria-hidden="true">
        <i style={{ width: width(left) }} />
        <i style={{ width: width(right) }} />
      </span>
      <span className="up">{display(right)}</span>
    </div>
  )
}

export function TradeSummary({ result, initial }: { result: Result | undefined; initial: number }) {
  return (
    <section className="panel trade-summary" aria-labelledby="trade-summary-title">
      <div className="row">
        <h2 id="trade-summary-title">거래 요약</h2>
      </div>
      {result ? <Experience result={result} initial={initial} /> : (
        <div className="experience">
          <div><h3>일별 손익</h3></div>
          <div><h3>원금과 비교</h3><h3>최대 낙폭과 회복</h3></div>
          <div><h3>주식 보유</h3></div>
          <div><h3>체결가 범위와 평균</h3></div>
        </div>
      )}
    </section>
  )
}

function Experience({ result, initial }: { result: Result; initial: number }) {
  const { gain, loss, above, below, drop, held, buy, sell } = experience(result, initial)
  const days = result.series.length
  const date = (index: number) => index < 0 ? '시작 시점' : dateText(result.series[index].candle.date)
  const percent = (count: number) => amount(Math.round(count / days * 1000) / 10) + '%'
  const period = held.completed
  return (
    <div className="experience">
      <div>
        <h3>일별 손익 <small>{amount(days)}거래일 중 보합 {amount(days - gain.days - loss.days)}일</small></h3>
        <div className="comparisons">
          <div className="comparison">
            <span></span><span>손실 {percent(loss.days)}</span><span></span><span>수익 {percent(gain.days)}</span>
          </div>
          <Comparison label="일수" left={loss.days} right={gain.days} />
          <Comparison label="하루 평균" left={loss.average} right={gain.average} money />
          <Comparison label="하루 최대" left={loss.extreme} right={gain.extreme} money />
          <Comparison label="최장 연속" left={loss.longest.days} right={gain.longest.days} />
        </div>
        <details open>
          <summary>연속 손익 구간</summary>
          {[loss, gain].map(({ longest }, i) => (
            <div className="row" key={i}>
              <span>{i ? '수익' : '손실'} {longest.days > 0 && date(longest.start) + ' ~ ' + date(longest.end)}</span>
              {longest.days ? won(longest.total, true) : '-'}
            </div>
          ))}
        </details>
      </div>
      <div>
        <h3>원금과 비교</h3>
        <div className="row">
          <span>원금 미만 {amount(below)}일 ({percent(below)})</span>
          <span>원금 초과 {amount(above)}일 ({percent(above)})</span>
        </div>
        <div className="row"><span>원금과 같은 날</span>{amount(days - above - below)}일</div>
        <h3>최대 낙폭과 회복</h3>
        <div className="row">
          <span>고점에서 저점까지</span>{drop ? amount(drop.low - drop.start) + '일' : '-'}
        </div>
        {drop && <small>{date(drop.start)} ~ {date(drop.low)}</small>}
        <div className="row">
          <span>저점에서 회복까지</span>
          {!drop ? '-' : drop.end < 0 ? '미회복 · ' + amount(drop.days) + '일 경과' : amount(drop.days) + '일'}
        </div>
        {drop && drop.end >= 0 && <small>{date(drop.low)} ~ {date(drop.end)}</small>}
      </div>
      <div>
        <h3>주식 보유</h3>
        <div className="row">
          <span>보유 {amount(held.days)}일 ({percent(held.days)})</span>
          <span>현금만 {amount(days - held.days)}일 ({percent(days - held.days)})</span>
        </div>
        <div className="holding-track"><i style={{ width: held.days / days * 100 + '%' }} /></div>
        <div className="row">
          <span>평균 보유 기간</span>
          {period ? amount(Math.round(period.average * 10) / 10) + '일' : '-'}
        </div>
        {period && <div className="row"><span>최단 {amount(period.min)}일</span>최장 {amount(period.max)}일</div>}
        {held.ongoing > 0 && <div className="row"><span>마지막 거래일 기준 보유 중</span>{amount(held.ongoing)}일</div>}
      </div>
      <div>
        <h3>체결가 범위와 평균</h3>
        <div className="value-ranges">
          <ValueRange label={'매수 ' + amount(buy.count) + '회'} range={buy.range} />
          <ValueRange label={'매도 ' + amount(sell.count) + '회'} range={sell.range} />
        </div>
        <div className="row">
          <span>평균 매수가 {buy.range ? won(buy.range.value) : '-'}</span>
          <span>평균 매도가 {sell.range ? won(sell.range.value) : '-'}</span>
        </div>
      </div>
    </div>
  )
}
