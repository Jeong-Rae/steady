import assert from 'node:assert/strict'
import test from 'node:test'
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { adjustRows, preparePrices } from './splits.ts'

const split = { firstTradingDay: '2018-05-04', suspendedFrom: '2018-04-30', sharesPerOldShare: 50 }
const before = '2018-04-27,2669000,2682000,2622000,2650000,606216'
const after = '2018-05-04,53000,53900,51800,51900,39565391'

test('삼성전자 거래정지일을 제외하고 분할 전 가격과 거래량만 환산한다', () => {
  const suspended = '2018-04-30,2650000,2650000,2650000,2650000,0'
  assert.deepEqual(adjustRows([before, suspended, after], [split]), [
    '2018-04-27,53380,53640,52440,53000,30310800,50',
    after + ',1',
  ])
})

test('마지막 일봉 이후의 분할은 적용하지 않는다', () => {
  assert.deepEqual(adjustRows([before], [split]), [before + ',1'])
})

test('여러 차례 분할하면 각 거래일 이후의 배율만 곱한다', () => {
  const second = { firstTradingDay: '2020-08-31', sharesPerOldShare: 2 }
  const last = '2020-08-31,25000,26000,24000,25000,100'
  assert.deepEqual(adjustRows([before, after, last], [split, second]), [
    '2018-04-27,26690,26820,26220,26500,60621600,100',
    '2018-05-04,26500,26950,25900,25950,79130782,2',
    last + ',1',
  ])
})

test('같은 분할을 중복 등록하거나 정수 배율이 아니면 게시를 중단한다', () => {
  assert.throws(() => adjustRows([before, after], [split, split]), /분할 이력/)
  assert.throws(() => adjustRows([before, after], [{ ...split, sharesPerOldShare: 0.5 }]), /분할 이력/)
})

test('거래정지 기간이 잘못되면 실제 거래일을 버리지 않는다', () => {
  const wrong = { ...split, suspendedFrom: '2018-04-27' }
  assert.throws(() => adjustRows([before, after], [wrong]), /거래량/)
  assert.throws(() => adjustRows([before, after], [{ ...split, firstTradingDay: '2018-02-30' }]), /분할 이력/)
})

test('연도별 원주가를 합치면 수집본과 일치하고 환산본은 전체 기간을 유지한다', t => {
  const dir = mkdtempSync(join(tmpdir(), 'steady-prices-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const header = 'date,open,high,low,close,volume\n'
  const rows = Array.from({ length: 11 }, (_, i) => `${2016 + i}-12-28,400,412,392,408,10\n`)
  rows[4] = '2020-08-28,400,412,392,408,10\n2020-08-31,100,103,98,102,40\n'
  const file = join(dir, 'AAPL.csv')
  writeFileSync(file, header + rows.join(''))

  const { raw, adjusted } = preparePrices(dir, 'AAPL')

  assert.equal(readdirSync(raw).length, 11)
  for (const [i, row] of rows.entries()) {
    assert.equal(readFileSync(join(raw, `${2016 + i}.csv`), 'utf8'), header + row)
  }
  const output = readFileSync(adjusted, 'utf8').trimEnd().split('\n')
  assert.equal(output.length, 13)
  assert.equal(output[1], '2016-12-28,100,103,98,102,40,4')
  assert.equal(output.at(-1), '2026-12-28,400,412,392,408,10,1')

  writeFileSync(file, header + rows.filter((_, i) => i !== 4).join(''))
  assert.throws(() => preparePrices(dir, 'AAPL'), /누락된 연도/)
  assert.equal(readFileSync(join(raw, '2020.csv'), 'utf8'), header + rows[4])

  writeFileSync(file, header + rows.slice(1).join(''))
  preparePrices(dir, 'AAPL')
  assert.ok(!readdirSync(raw).includes('2016.csv'))
})
