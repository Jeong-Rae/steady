import '../../src/s3d/theme.css'
import { groupBy } from 'es-toolkit'
import { beforeEach, describe, test } from 'vitest'
import { commands, userEvent } from 'vitest/browser'
import type { ComponentMeta } from '../../src/s3d/meta.types'

type Behavior = ComponentMeta['behavior']
type Step = () => void | Promise<void>

type Transition<B extends Behavior> = B['transitions'][number]
type State<B extends Behavior> = B['initial'] | Transition<B>['from' | 'to']

type Scenario<B extends Behavior, T extends Transition<B> = Transition<B>> = {
  prepare: Record<B['initial'] | T['from'], Step>
  states: Record<keyof B['states'], Step>
  events: Record<T['event'], Step>
  conditions: Record<Extract<T, { condition: string }>['condition'], Step>
  effects: Record<Extract<T, { effect: string }>['effect'], Step>
}

async function indigo() {
  Object.assign(document.documentElement.dataset, { s3dBrand: 's3d-indigo', s3dTheme: 'investing', market: 'kr' })

  await commands.emulateMedia({ reducedMotion: 'no-preference', forcedColors: 'none' })
  await userEvent.pointer({ coords: { x: 0, y: 0 } })
}

export function testTransitions<B extends Behavior>(
  { component, behavior }: {
    component: ComponentMeta['component']
    behavior: B & { states: Record<State<B>, string> }
  },
  fixture: () => Scenario<NoInfer<B>>,
) {
  const create: () => Record<keyof Scenario<B>, Record<string, Step>> = fixture

  describe(component.name, () => {
    beforeEach(indigo)

    test('초기 상태 > ' + behavior.initial, async () => {
      const { prepare, states } = create()

      await prepare[behavior.initial]()

      await states[behavior.initial]()
    })

    const groups = groupBy(behavior.transitions, transition => transition.from)

    for (const [from, transitions] of Object.entries(groups)) {
      describe(from, () => {
        for (const { event, condition, to, effect } of transitions) {
          test([condition, event, to, effect].filter(Boolean).join(' > '), async () => {
            const { prepare, states, conditions, events, effects } = create()

            if (condition) await conditions[condition]()
            await prepare[from]()

            await states[from]()

            await events[event]()

            await states[to]()
            if (effect) await effects[effect]()
          })
        }
      })
    }
  })
}
