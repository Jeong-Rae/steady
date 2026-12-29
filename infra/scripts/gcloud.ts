import { execFileSync } from 'node:child_process'

export const bucket = 'gs://' + (process.env.STEADY_BUCKET ?? 'dusst-steady-prices')

export function storage(...args: string[]) {
  execFileSync('gcloud', ['storage', ...args], { stdio: 'inherit' })
}
