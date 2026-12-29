import { describe, expect } from 'vitest'
import { render } from 'vitest-browser-react'
import { LabeledDivider } from '../../src/s3d/LabeledDivider'
import meta from '../../src/s3d/LabeledDivider/LabeledDivider.meta'
import { testTransitions } from './transitions'

describe.each([
  { width: 360, label: '2026년 12월', wraps: false },
  { width: 140, label: '2026년 12월 거래 내역', wraps: true },
  { width: 140, label: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', wraps: true },
])('$width px · $label', ({ width, label, wraps }) => {
  testTransitions(meta, () => {
    let view: Awaited<ReturnType<typeof render>>

    function sample(variant?: 'badge') {
      return <div style={{ width }}><LabeledDivider label={label} variant={variant} /></div>
    }

    function checkLayout(badge: boolean) {
      const group = view.getByRole('separator', { name: label }).element()
      const text = view.getByText(label).element()
      const box = text.getBoundingClientRect()
      const style = getComputedStyle(text)
      expect(view.getByRole('separator').elements()).toHaveLength(1)
      expect(style.backgroundColor !== 'rgba(0, 0, 0, 0)').toBe(badge)
      expect(box.height - 2 * parseFloat(style.paddingTop) > parseFloat(style.lineHeight)).toBe(wraps)
      expect(group.scrollWidth).toBe(width)

      const lines = Array.from(group.querySelectorAll('hr'), line => line.getBoundingClientRect())
      expect(lines).toHaveLength(2)
      expect(lines[0].width).toBeCloseTo(lines[1].width, 1)
      for (const line of lines) {
        expect(line.width).toBeGreaterThan(0)
        expect(line.height).toBe(1)
        expect(line.y + line.height / 2).toBeCloseTo(box.y + box.height / 2)
      }
    }

    return {
      conditions: {},
      prepare: {
        async '텍스트'() {
          view = await render(sample())
        },
      },
      states: {
        '텍스트': () => checkLayout(false),
        '배지': () => checkLayout(true),
      },
      events: {
        async '배지로 변경'() {
          await view.rerender(sample('badge'))
        },
      },
      effects: {},
    }
  })
})
