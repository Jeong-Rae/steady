import errorAsset from '@/assets/status/error.svg'
import emptyDocuments from '@/assets/status/empty-documents.svg'
import { assert, describe, expect } from 'vitest'
import { render } from 'vitest-browser-react'
import { Asset } from '@/s3d/Asset'
import { Icon } from '@/s3d/Icon'
import asset from '@/s3d/Asset/Asset.meta'
import icon from '@/s3d/Icon/Icon.meta'
import { testTransitions } from '@tests/s3d/transitions'

describe.each([
  [asset, () => <Asset src={errorAsset} size={36} color="original" />, 36, 'original'],
  [asset, () => <Asset src={emptyDocuments} size={48} />, 48, 'currentColor'],
  [icon, () => <Icon name="calendar" />, 18, 'icon'],
  [icon, () => <Icon name="help" size={16} />, 16, 'icon'],
] as const)('그림 %#', (meta, artwork, size, rendering) => {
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

          if (rendering === 'icon') return
          if (rendering === 'original') {
            assert.instanceOf(graphic, HTMLImageElement)
            await graphic.decode()
            expect(graphic.src).toBe(new URL(errorAsset, document.baseURI).href)
            expect(graphic.alt).toBe('')
          } else {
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
