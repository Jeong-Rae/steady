#!/usr/bin/env node
import { execFileSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { adjust } from './splits.ts'
import { bucket, storage } from './gcloud.ts'

const root = resolve(import.meta.dirname, '../..')
const local = resolve(root, '.prices/adjusted')
const candidates = resolve(root, '.prices/candidates')
const remote = bucket + '/prices/adjusted/'
const symbols = ['005930', 'AAPL', 'SPY', 'QQQ'] as const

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
    const adjusted = symbols.map(symbol => adjust(candidates, symbol))
    if (process.argv[2] === 'publish') {
      storage('cp', ...symbols.map(symbol => resolve(candidates, symbol + '.csv')), bucket + '/prices/daily/')
      storage('cp', ...adjusted, remote)
    }
    break
  }
  case 'pull':
    mkdirSync(local, { recursive: true })
    storage('cp', ...symbols.map(symbol => remote + symbol + '.csv'), local)
    break
  default:
    console.error('prices.ts collect|adjust|publish|pull')
    process.exitCode = 1
}
