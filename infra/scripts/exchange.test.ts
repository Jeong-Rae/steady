import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { collectRates } from './exchange.ts'

test('마지막 거래일에 공시가 없으면 직전 종가의 날짜를 유지하고 잘못된 응답으로 덮어쓰지 않는다', async t => {
  const directory = mkdtempSync(join(tmpdir(), 'rates-'))
  t.after(() => rmSync(directory, { recursive: true }))
  writeFileSync(join(directory, 'AAPL.csv'), 'date,open,high,low,close,volume\n2025-12-31,1,1,1,1,1\n')
  const file = join(directory, 'USDKRW.csv')
  const row = [{ TIME: '20251219', DATA_VALUE: '1444.5' }, { TIME: '20251230', DATA_VALUE: '1439' }]
  t.mock.method(globalThis, 'fetch', async (url: string) => {
    assert.match(url, /731Y003\/D\/\d{8}\/\d{8}\/0000003$/)
    if (url.includes('/20251231/20251231/')) return Response.json({ RESULT: { CODE: 'INFO-200' } })
    return Response.json({ StatisticSearch: { list_total_count: row.length, row } })
  })

  await collectRates(directory, ['AAPL'])
  const expected = 'date,close\n2025-12-19,1444.5\n2025-12-30,1439\n'
  assert.equal(readFileSync(file, 'utf8'), expected)

  row[1].DATA_VALUE = '0'
  await assert.rejects(collectRates(directory, ['AAPL']), /환율 확인/)
  assert.equal(readFileSync(file, 'utf8'), expected)
})
