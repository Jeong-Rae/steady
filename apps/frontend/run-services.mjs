import concurrently from 'concurrently'

const [app, engine, frontend] = process.argv.slice(2)
const commands = [
  { command: app, name: 'APP', prefixColor: 'green' },
  { command: engine, name: 'ENGINE', prefixColor: 'magenta' },
]
if (frontend) {
  commands.unshift({ command: frontend, name: 'FE', prefixColor: 'cyan' })
}

// The CLI changes the Windows console code page, which can erase terminal output.
try {
  await concurrently(commands, { killOthersOn: ['success', 'failure'] }).result
} catch {
  process.exitCode = 1
}
