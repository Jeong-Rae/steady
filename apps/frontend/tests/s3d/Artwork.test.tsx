import { describe, expect } from 'vitest'
import { render } from 'vitest-browser-react'
import { Asset } from '~/Asset'
import { Icon } from '~/Icon'
import asset from '../../src/s3d/Asset/Asset.meta'
import icon from '../../src/s3d/Icon/Icon.meta'
import { testTransitions } from './transitions'

describe.each([
  [asset, () => <Asset name="error" size={36} />, 36],
  [asset, () => <Asset name="documents" size={48} />, 48],
  [icon, () => <Icon name="calendar" />, 18],
  [icon, () => <Icon name="help" size={16} />, 16],
] as const)('그림 %#', (meta, artwork, size) => {
  testTransitions(meta, () => {
    let view: Awaited<ReturnType<typeof render>>

    return {
      conditions: {},
      prepare: {
        async 장식() {
          view = await render(artwork())
        },
      },
      states: {
        장식() {
          const svg = view.container.querySelector('svg')
          expect(svg).toHaveAttribute('aria-hidden', 'true')
          expect(svg?.getBoundingClientRect()).toMatchObject({ width: size, height: size })
        },
      },
      events: {},
      effects: {},
    }
  })
})
