import { execFileSync } from 'node:child_process'

export const bucket = 'gs://' + (process.env.STEADY_BUCKET ?? 'dusst-steady-prices')

export function storage(...args: string[]) {
  if (process.platform === 'win32') {
    const script = execFileSync('where.exe', ['gcloud.ps1'], { encoding: 'utf8' }).split(/\r?\n/)[0]
    execFileSync('powershell.exe', ['-NoProfile', '-File', script, 'storage', ...args], { stdio: 'inherit' })
    return
  }
  execFileSync('gcloud', ['storage', ...args], { stdio: 'inherit' })
}
