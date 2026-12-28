import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import splits from '../splits.json' with { type: 'json' }

type Split = { firstTradingDay: string, sharesPerOldShare: number, suspendedFrom?: string }

export function adjust(directory: string, symbol: keyof typeof splits) {
  const source = readFileSync(resolve(directory, symbol + '.csv'), 'utf8')
  const [header, ...rows] = source.trimEnd().split(/\r?\n/)
  const end = rows.at(-1)!.split(',')[0]
  const events: Split[] = splits[symbol].filter(event => event.firstTradingDay <= end)
  const output = [header + ',sharesPerOldShare']

  for (const row of rows) {
    const [day, open, high, low, close, volume] = row.split(',')
    const upcoming = events.filter(event => day < event.firstTradingDay)
    if (upcoming.some(event => event.suspendedFrom && day >= event.suspendedFrom)) continue

    const factor = upcoming.reduce((value, event) => value * event.sharesPerOldShare, 1)
    const prices = [open, high, low, close].map(price => Number(price) / factor)
    output.push([day, ...prices, BigInt(volume) * BigInt(factor), factor].join(','))
  }

  const target = resolve(directory, 'adjusted', symbol + '.csv')
  writeFileSync(target, output.join('\n') + '\n')
  return target
}
