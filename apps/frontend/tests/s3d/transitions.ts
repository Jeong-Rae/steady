import '../../src/s3d/theme.css'
import { groupBy } from 'es-toolkit'
import { beforeEach, describe, test } from 'vitest'
import { commands, userEvent } from 'vitest/browser'
import type { ComponentMeta } from '../../src/s3d/meta.types'

type Check = () => Promise<void>

export function testTransitions<M extends ComponentMeta>(
  { component, behavior }: M,
  initial: Check,
  checks: Record<keyof M['behavior']['transitions'], Check>,
) {
  describe(component.name, () => {
    beforeEach(async () => {
      Object.assign(document.documentElement.dataset, { s3dBrand: 's3d-indigo', s3dTheme: 'investing', market: 'kr' })
      await commands.emulateMedia({ reducedMotion: 'no-preference', forcedColors: 'none' })
      await userEvent.pointer({ coords: { x: 0, y: 0 } })
    })

    test('초기 상태 > ' + behavior.initial, initial)
    const groups = groupBy(Object.entries(behavior.transitions), ([, transition]) => transition.from)
    for (const [from, transitions] of Object.entries(groups)) {
      describe(from, () => {
        for (const [key, { event, condition, to, effect }] of transitions) {
          test([condition, event, to, effect].filter(Boolean).join(' > '), checks[key])
        }
      })
    }
  })
}
