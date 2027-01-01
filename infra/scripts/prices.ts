#!/usr/bin/env node
import { execFileSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { collectRates } from './exchange.ts'
import { preparePrices } from './splits.ts'
import { bucket, publishedFiles, storage } from './gcloud.ts'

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

const remoteRates = bucket + '/prices/FX/USDKRW/close.csv'
switch (process.argv[2]) {
  case 'rates':
    await collectRates(local, listings.map(listing => listing.symbol))
    break
  case 'collect':
    mkdirSync(candidates, { recursive: true })
    execFileSync('gradle', [':price-sync:bootRun', '--args=--prices.cron=-'], {
      cwd: root,
      env: { ...process.env, PRICE_PROVIDER: 'kis', PRICES_DIRECTORY: candidates },
      stdio: 'inherit',
    })
    await collectRates(candidates, listings.map(listing => listing.symbol))
    break
  case 'adjust':
  case 'publish': {
    const files = listings.map(listing => ({
      remote: remoteDirectory(listing),
      ...preparePrices(candidates, listing.symbol),
    }))
    if (process.argv[2] === 'publish') {
      if (publishedFiles()) throw new Error('Manifest 전환 후에는 ./market storage sync를 사용하세요.')
      storage('cp', resolve(candidates, 'USDKRW.csv'), remoteRates)
      for (const { remote, raw, adjusted } of files) {
        storage('rsync', raw, remote + '/raw/', '--checksums-only',
          '--exclude=^(?![0-9]{4}[.]csv$)', '--delete-unmatched-destination-objects')
        storage('cp', adjusted, remote + '/adjusted.csv')
      }
    }
    break
  }
  case 'pull': {
    const files = publishedFiles()
    function published(path: string) {
      if (!files) return path
      const version = files[path.slice(bucket.length + 1)]?.generation
      if (!version || !/^[0-9]+$/.test(version)) throw new Error('Manifest에 버전이 없습니다. ' + path)
      return path + '#' + version
    }
    mkdirSync(local, { recursive: true })
    storage('cp', published(remoteRates), resolve(local, 'USDKRW.csv'))
    for (const listing of listings) {
      storage('cp', published(remoteDirectory(listing) + '/adjusted.csv'), resolve(local, listing.symbol + '.csv'))
    }
    break
  }
  default:
    console.error('prices.ts collect|rates|adjust|publish|pull')
    process.exitCode = 1
}
