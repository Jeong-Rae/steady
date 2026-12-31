import errorAsset from '@/assets/status/error.svg'
import emptyDocuments from '@/assets/status/empty-documents.svg'
import { assert, describe, expect } from 'vitest'
import { render } from 'vitest-browser-react'
import { Asset } from '~/Asset'
import { Icon } from '~/Icon'
import asset from '../../src/s3d/Asset/Asset.meta'
import icon from '../../src/s3d/Icon/Icon.meta'
import { testTransitions } from './transitions'

describe.each([
  [asset, () => <Asset src={errorAsset} size={36} />, 36],
  [asset, () => <Asset src={emptyDocuments} size={48} />, 48],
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
        async 장식() {
          const graphic = view.container.firstElementChild
          assert.isNotNull(graphic)
          expect(graphic).toHaveAttribute('aria-hidden', 'true')
          expect(graphic.getBoundingClientRect()).toMatchObject({ width: size, height: size })

          if (meta === asset) {
            const mask = getComputedStyle(graphic).maskImage
            expect(mask).toMatch(/^url\("/)
            const image = new Image()
            image.src = mask.slice(5, -2)
            await image.decode()
          }
        },
      },
      events: {},
      effects: {},
    }
  })
})
