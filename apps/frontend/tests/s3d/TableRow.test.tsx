import { expect } from 'vitest'
import { render } from 'vitest-browser-react'
import { TableRow } from '@/s3d/TableRow'
import meta from '@/s3d/TableRow/TableRow.meta'
import { testTransitions } from '@tests/s3d/transitions'

testTransitions(meta, () => {
  let view: Awaited<ReturnType<typeof render>>

  function rows(align: 'left' | 'space-between') {
    return (
      <dl style={{ width: 240 }}>
        <TableRow align={align} leftRatio={30} left="수량" right={3} />
        <TableRow align={align} leftRatio={30} left="상품 이름" right={<strong>ABCDEFGHIJKLMNOPQRSTUVWXYZ</strong>} />
      </dl>
    )
  }

  function checkColumns(edge: 'left' | 'right', offset: number) {
    const terms = view.getByRole('term').elements()
    const values = view.getByRole('definition').elements()
    expect(values).toHaveLength(2)
    for (const [index, value] of values.entries()) {
      const label = terms[index].getBoundingClientRect()
      const box = value.getBoundingClientRect()
      expect(box[edge] - label.left).toBeCloseTo(offset)
      expect(value.scrollWidth).toBeLessThanOrEqual(value.clientWidth)
      expect(box.left >= label.right || box.top >= label.bottom).toBe(true)
    }
  }

  return {
    conditions: {},
    prepare: {
      async 양끝() {
        view = await render(rows('space-between'))
      },
    },
    states: {
      양끝: () => checkColumns('right', 240),
      왼쪽: () => checkColumns('left', 72),
    },
    events: {
      async '왼쪽 정렬'() {
        await view.rerender(rows('left'))
      },
    },
    effects: {},
  }
})
