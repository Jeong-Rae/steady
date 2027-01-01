import { execFile, execFileSync, spawn, spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { createServer } from 'node:net'
import { join, resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { promisify } from 'node:util'

const run = promisify(execFile)
const codespace = process.env.CODESPACES === 'true' ? process.env.CODESPACE_NAME : undefined
const windows = process.platform === 'win32'
const isolateChildren = Boolean(codespace) && process.platform === 'linux'
const stop = new AbortController()
const children = new Set()

function start(command, args, options = {}) {
  const child = spawn(command, args, {
    stdio: codespace ? ['ignore', 'inherit', 'inherit'] : 'inherit',
    detached: isolateChildren,
    ...options,
  })
  children.add(child)
  return new Promise((resolve, reject) => {
    child.once('error', reject)
    child.once('exit', (code, signal) => resolve(code ?? (signal === 'SIGINT' ? 130 : 1)))
  })
}

function checkPort(port) {
  return new Promise((resolve, reject) => {
    const probe = createServer()
    probe.once('error', (error) => reject(new Error(`Cannot listen on 127.0.0.1:${port}: ${error.message}`)))
    probe.listen(port, '127.0.0.1', () => probe.close(resolve))
  })
}

async function waitFor(check, timeout, message) {
  const deadline = Date.now() + timeout
  do {
    stop.signal.throwIfAborted()
    const result = await check()
    if (result) return result
    await delay(1000, undefined, { signal: stop.signal })
  } while (Date.now() < deadline)
  throw new Error(message)
}

async function listening(port) {
  try {
    const signal = AbortSignal.any([stop.signal, AbortSignal.timeout(1000)])
    const response = await fetch(`http://127.0.0.1:${port}/`, { signal, redirect: 'manual' })
    await response.body?.cancel()
    return true
  } catch {
    return false
  }
}

function ghArgs(...args) {
  return ['codespace', 'ports', ...args, '--codespace', codespace]
}

async function publish(port, ports) {
  const gh = (...args) => run('gh', ghArgs(...args), { signal: stop.signal, timeout: 30_000 })
  const findPort = async () => {
    const { stdout } = await gh('--json', 'sourcePort,visibility,browseUrl')
    return JSON.parse(stdout).find((entry) => entry.sourcePort === port)
  }

  await waitFor(async () => (await Promise.all(ports.map(listening))).every(Boolean),
    300_000, `Timed out waiting for ports ${ports.join(', ')}`)

  let forwarded = await findPort()
  let forwardExit
  if (!forwarded) {
    // Use an ephemeral local port because the dev server already owns the source port.
    forwardExit = start('gh', ghArgs('forward', `${port}:0`)).then((code) => {
      throw new Error(`Port forwarding for ${port} exited (${code})`)
    })
    forwarded = await Promise.race([forwardExit,
      waitFor(findPort, 30_000, `Codespaces did not register port ${port}`)])
  }

  const makePublic = async () => {
    if (forwarded.visibility !== 'public') await gh('visibility', `${port}:public`)
    const publicPort = await waitFor(async () => {
      const entry = await findPort()
      return entry?.visibility === 'public' && entry.browseUrl
    }, 30_000, `Codespaces did not confirm public visibility for port ${port}`)
    console.log(`Public URL: ${publicPort}`)
  }

  // Keep the forwarding session alive for as long as the server is running.
  if (forwardExit) {
    await Promise.race([makePublic(), forwardExit])
    await forwardExit
  } else {
    await makePublic()
  }
}

async function main() {
  const frontend = process.argv[2] === 'frontend'
  const change = process.env.usage_change ?? ''
  const match = /^std-(0|[1-9][0-9]{0,4})$/.exec(change)
  if (!match || Number(match[1]) > 15535) throw new Error('Expected a Change ID between std-0 and std-15535')

  const entries = execFileSync('git', ['worktree', 'list', '--porcelain', '-z'], { encoding: 'utf8' })
    .split('\0')
    .filter((entry) => entry.startsWith('worktree '))
    .map((entry) => resolve(entry.slice('worktree '.length)))
  const worktree = join(entries[0], '.worktree', change)
  if (!entries.includes(worktree) || !existsSync(worktree)) throw new Error(`Git worktree not found: ${worktree}`)

  const number = Number(match[1])
  const appPort = 10000 + number
  const enginePort = 30000 + number
  const port = frontend ? 50000 + number : appPort
  const ports = frontend ? [port] : [port, enginePort]
  const useWorktreeBackend = process.env.usage_backend === 'worktree'
  if ((!frontend || useWorktreeBackend) && !existsSync(join(worktree, 'tools/mise/worktree-dev.mjs'))) {
    throw new Error(`${change} needs the worktree backend configuration. Update it from a branch containing worktree:be.`)
  }

  const env = { ...process.env }
  if (frontend) {
    if (!existsSync(join(worktree, 'apps/frontend/package.json'))) throw new Error(`Frontend not found in ${change}`)
    env.STEADY_DEV_API_URL = `http://127.0.0.1:${useWorktreeBackend ? appPort : 8080}`
  } else {
    env.SERVER_PORT = String(appPort)
    env.STEADY_DEV_ENGINE_PORT = String(enginePort)
    env.ENGINE_URL = `http://127.0.0.1:${enginePort}`
  }

  if (process.env.CODESPACES === 'true') {
    if (!codespace) throw new Error('CODESPACE_NAME is required in Codespaces')
    const domain = process.env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN
    if (frontend) {
      if (!domain) throw new Error('GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN is required for the frontend')
      env.__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS = `${codespace}-${port}.${domain}`
    }
  }

  const legacy = frontend && !existsSync(join(worktree, '.config/mise/local.toml'))
  const args = ['-E', legacy ? 'local-dev' : 'local', 'run', legacy ? 'local:frontend' : `${process.argv[2]}:dev`]
  if (frontend) args.push('--port', String(port), '--strictPort')
  await Promise.all(ports.map(checkPort))
  stop.signal.throwIfAborted()

  const command = windows ? 'powershell.exe' : './mise'
  const wrapperArgs = windows ? ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', 'tools/mise/wrapper.ps1'] : []
  const serverExit = start(command, [...wrapperArgs, ...args], { cwd: worktree, env })
  if (!codespace) return serverExit

  const publishing = publish(port, ports)
  return Promise.race([serverExit.then((code) => code || 1), publishing.then(() => serverExit)])
}

try {
  for (const [signal, code] of [['SIGINT', 130], ['SIGTERM', 143]]) {
    process.on(signal, () => {
      if (stop.signal.aborted) return
      process.exitCode = code
      stop.abort()
      for (const child of children) terminate(child)
    })
  }
  const code = await main()
  if (!stop.signal.aborted) process.exitCode = code
} catch (error) {
  if (!stop.signal.aborted) {
    console.error(error.stderr?.trim() || error.message)
    process.exitCode = 1
  }
} finally {
  stop.abort()
  for (const child of children) terminate(child)
}

function terminate(child) {
  children.delete(child)
  if (!child.pid) return
  if (!isolateChildren) {
    if (child.exitCode === null && child.signalCode === null) child.kill()
    return
  }
  // pnpm can put Vite in its own process group within the detached session.
  const result = spawnSync('pkill', ['-TERM', '-s', String(child.pid)])
  if (result.status === 0 || result.status === 1) return
  try {
    process.kill(-child.pid, 'SIGTERM')
  } catch (error) {
    if (error.code !== 'ESRCH') throw error
  }
}
