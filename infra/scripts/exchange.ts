import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'

const day = 86_400_000
const iso = (time: number) => new Date(time).toISOString().slice(0, 10)
const compact = (time: number) => iso(time).replaceAll('-', '')

export async function collectRates(directory: string, symbols: string[]) {
  const periods = symbols.map(symbol => {
    const rows = readFileSync(resolve(directory, symbol + '.csv'), 'utf8').trim().split(/\r?\n/)
    return [Date.parse(rows[1].split(',')[0]), Date.parse(rows.at(-1)!.split(',')[0])]
  })
  const start = Math.min(...periods.map(([first]) => first)) - 14 * day
  const end = Math.max(...periods.map(([, last]) => last))
  const key = process.env.ECOS_API_KEY || 'sample'
  const limit = key === 'sample' ? 10 : 1000
  const days = key === 'sample' ? 14 : 365
  const rows = ['date,close']
  let previous = start - day
  for (let from = start; from <= end; from += days * day) {
    const to = Math.min(end, from + (days - 1) * day)
    const path = '731Y003/D/' + compact(from) + '/' + compact(to) + '/0000003'
    const response = await fetch('https://ecos.bok.or.kr/api/StatisticSearch/' + encodeURIComponent(key)
      + '/json/kr/1/' + limit + '/' + path, { signal: AbortSignal.timeout(30000) })
    if (!response.ok) throw new Error('ECOS HTTP ' + response.status)
    const { StatisticSearch: data, RESULT } = await response.json()
    if (RESULT?.CODE === 'INFO-200' && to === end) break
    if (!data || data.row.length !== data.list_total_count) {
      throw new Error('환율 조회 실패 ' + path + ' ' + RESULT?.CODE)
    }
    for (const { TIME, DATA_VALUE } of data.row) {
      const date = TIME.replace(/^(....)(..)(..)$/, '$1-$2-$3')
      const time = Date.parse(date)
      if (!(time >= from && time <= to && time > previous && time - previous <= 14 * day)
          || !/^\d+(\.\d+)?$/.test(DATA_VALUE) || !(Number(DATA_VALUE) > 0)) {
        throw new Error('환율 확인 필요 ' + date)
      }
      rows.push(date + ',' + DATA_VALUE)
      previous = time
    }
    await wait(250)
  }
  if (rows.length === 1 || end - previous > 14 * day) throw new Error('환율 기록이 부족합니다.')
  writeFileSync(resolve(directory, 'USDKRW.csv'), rows.join('\n') + '\n')
  console.log(rows.length - 1, rows[1], rows.at(-1))
}
