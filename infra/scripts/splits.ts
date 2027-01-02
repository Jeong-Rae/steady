import { mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import splits from '../splits.json' with { type: 'json' }

type Split = { firstTradingDay: string, sharesPerOldShare: number, suspendedFrom?: string }

export function preparePrices(directory: string, symbol: string) {
  const source = readFileSync(resolve(directory, symbol + '.csv'), 'utf8')
  const [header, ...rows] = source.trimEnd().split(/\r?\n/)
  if (header !== 'date,open,high,low,close,volume' || !rows.length) {
    throw new Error(symbol + ' 원주가 CSV가 필요합니다.')
  }
  for (const [index, row] of rows.entries()) {
    const day = row.split(',', 1)[0]
    if (!validDay(day) || (index > 0 && day <= rows[index - 1].slice(0, 10))) {
      throw new Error(symbol + ' 원주가 거래일을 확인하세요. ' + day)
    }
  }
  const years = Object.groupBy(rows, row => row.slice(0, 4))
  const keys = Object.keys(years)
  if (keys.length < 10 || Number(keys.at(-1)) - Number(keys[0]) !== keys.length - 1) {
    throw new Error(symbol + ' 10년 원주가에 누락된 연도가 있습니다.')
  }
  if (!Object.hasOwn(splits, symbol)) throw new Error(symbol + ' 분할 이력을 등록하세요.')
  const output = adjustRows(rows, splits[symbol as keyof typeof splits])
  const adjusted = resolve(directory, 'adjusted', symbol + '.csv')
  mkdirSync(resolve(directory, 'adjusted'), { recursive: true })
  writeFileSync(adjusted, [header + ',sharesPerOldShare', ...output].join('\n') + '\n')

  const raw = resolve(directory, 'raw', symbol)
  mkdirSync(raw, { recursive: true })
  for (const [year, days] of Object.entries(years)) {
    writeFileSync(resolve(raw, year + '.csv'), header + '\n' + days!.join('\n') + '\n')
  }
  for (const file of readdirSync(raw)) {
    if (/^\d{4}\.csv$/.test(file) && !years[file.slice(0, 4)]) unlinkSync(resolve(raw, file))
  }
  return { raw, adjusted }
}

function validDay(day: string) {
  const date = new Date(day)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === day
}

export function adjustRows(rows: string[], events: Split[]) {
  const end = rows.at(-1)!.split(',')[0]
  const dates = new Set<string>()
  for (const { firstTradingDay, sharesPerOldShare, suspendedFrom } of events) {
    if (!validDay(firstTradingDay) || dates.has(firstTradingDay)
      || !Number.isSafeInteger(sharesPerOldShare) || sharesPerOldShare < 2
      || (suspendedFrom !== undefined && (!validDay(suspendedFrom) || suspendedFrom >= firstTradingDay))) {
      throw new Error('분할 이력을 확인하세요. ' + firstTradingDay)
    }
    dates.add(firstTradingDay)
  }
  const output: string[] = []

  for (const row of rows) {
    const [day, open, high, low, close, volume] = row.split(',')
    const upcoming = events.filter(event => day < event.firstTradingDay && event.firstTradingDay <= end)
    if (upcoming.some(event => event.suspendedFrom && day >= event.suspendedFrom)) {
      if (BigInt(volume) !== 0n) throw new Error('거래정지 기간에 거래량이 있습니다. ' + day)
      continue
    }

    const factor = upcoming.reduce((value, event) => value * event.sharesPerOldShare, 1)
    if (factor === 1) {
      output.push(row + ',1')
      continue
    }
    const prices = [open, high, low, close].map(price => Number(price) / factor)
    output.push([day, ...prices, BigInt(volume) * BigInt(factor), factor].join(','))
  }

  return output
}
