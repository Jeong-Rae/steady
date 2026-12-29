#!/usr/bin/env node
import { execFileSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { adjust } from './splits.ts'
import { bucket, storage } from './gcloud.ts'

const root = resolve(import.meta.dirname, '../..')
const local = resolve(root, '.prices/adjusted')
const candidates = resolve(root, '.prices/candidates')
const listings = [
  { exchange: 'KRX', symbol: '005930' },
  { exchange: 'NAS', symbol: 'AAPL' },
  { exchange: 'NAS', symbol: 'QQQ' },
  { exchange: 'AMS', symbol: 'SPY' },
] as const

function remoteDirectory({ exchange, symbol }: typeof listings[number]) {
  return `${bucket}/prices/${exchange}/${symbol}`
}

switch (process.argv[2]) {
  case 'collect':
    mkdirSync(candidates, { recursive: true })
    execFileSync('gradle', [':price-sync:bootRun', '--args=--prices.cron=-'], {
      cwd: root,
      env: { ...process.env, PRICE_PROVIDER: 'kis', PRICES_DIRECTORY: candidates },
      stdio: 'inherit',
    })
    break
  case 'adjust':
  case 'publish': {
    mkdirSync(resolve(candidates, 'adjusted'), { recursive: true })
    const files = listings.map(listing => ({
      remote: remoteDirectory(listing),
      raw: resolve(candidates, listing.symbol + '.csv'),
      adjusted: adjust(candidates, listing.symbol),
    }))
    if (process.argv[2] === 'publish') {
      for (const { remote, raw, adjusted } of files) {
        storage('cp', raw, remote + '/raw.csv')
        storage('cp', adjusted, remote + '/adjusted.csv')
      }
    }
    break
  }
  case 'pull':
    mkdirSync(local, { recursive: true })
    for (const listing of listings) {
      storage('cp', remoteDirectory(listing) + '/adjusted.csv', resolve(local, listing.symbol + '.csv'))
    }
    break
  default:
    console.error('prices.ts collect|adjust|publish|pull')
    process.exitCode = 1
}
