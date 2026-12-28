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
  case 'publish':
    mkdirSync(resolve(candidates, 'adjusted'), { recursive: true })
    storage('cp', ...symbols.map(symbol => adjust(candidates, symbol)), remote)
    break
  case 'pull':
    mkdirSync(local, { recursive: true })
    storage('cp', ...symbols.map(symbol => remote + symbol + '.csv'), local)
    break
  default:
    console.error('prices.ts collect|publish|pull')
    process.exitCode = 1
}
