import { execFileSync } from 'node:child_process'

export const bucket = 'gs://' + (process.env.STEADY_BUCKET ?? 'dusst-steady-prices')

function command() {
  if (process.platform === 'win32') {
    const script = execFileSync('where.exe', ['gcloud.ps1'], { encoding: 'utf8' }).split(/\r?\n/)[0]
    return ['powershell.exe', '-NoProfile', '-File', script, 'storage']
  }
  return ['gcloud', 'storage']
}

export function storage(...args: string[]) {
  const [program, ...prefix] = command()
  execFileSync(program, [...prefix, ...args], { stdio: 'inherit' })
}

export function publishedFiles(): Record<string, { generation: string }> | undefined {
  const [program, ...prefix] = command()
  const read = (...args: string[]) => execFileSync(program, [...prefix, ...args], { encoding: 'utf8' })
  const path = bucket + '/prices/manifest.json'
  if (!read('ls', bucket + '/prices/').split(/\r?\n/).includes(path)) return
  const manifest = JSON.parse(read('cat', path))
  if (manifest.schemaVersion !== 1 || !manifest.files) throw new Error('Manifest 형식을 확인하세요.')
  return manifest.files
}
