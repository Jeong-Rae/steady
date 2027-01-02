import { expect } from 'vitest'
import { render } from 'vitest-browser-react'
import { GridList } from '@/s3d/GridList'
import meta from '@/s3d/GridList/GridList.meta'
import { testTransitions } from '@tests/s3d/transitions'

testTransitions(meta, () => {
  let view: Awaited<ReturnType<typeof render>>

  function sample(column?: 1 | 2 | 4) {
    return (
      <div style={{ width: 320 }}>
        <GridList column={column}>
          <GridList.Item>ABCDEFGHIJKLMNOPQRSTUVWXYZ</GridList.Item>
          <GridList.Item>두 번째</GridList.Item>
          <GridList.Item>세 번째</GridList.Item>
          <GridList.Item>네 번째</GridList.Item>
        </GridList>
      </div>
    )
  }

  function checkLayout(columns: number) {
    const list = view.getByRole('list').element()
    const boxes = view.getByRole('listitem').elements().map(item => item.getBoundingClientRect())
    expect(list.scrollWidth).toBe(list.clientWidth)
    expect(boxes).toHaveLength(4)
    for (const [index, box] of boxes.entries()) {
      expect(box.width).toBeCloseTo(boxes[0].width, 1)
      expect(box.left).toBe(boxes[index % columns].left)
      expect(box.top).toBe(boxes[index - index % columns].top)
      if (index % columns) expect(box.left).toBeGreaterThan(boxes[index - 1].right)
      if (index >= columns) expect(box.top).toBeGreaterThan(boxes[index - columns].bottom)
    }
  }

  return {
    conditions: {},
    prepare: {
      async '세 열'() {
        view = await render(sample())
      },
    },
    states: {
      '세 열': () => checkLayout(3),
      '두 열': () => checkLayout(2),
      '한 열': () => checkLayout(1),
      '네 열': () => checkLayout(4),
    },
    events: {
      async '두 열로 변경'() { await view.rerender(sample(2)) },
      async '한 열로 변경'() { await view.rerender(sample(1)) },
      async '네 열로 변경'() { await view.rerender(sample(4)) },
    },
    effects: {},
  }
})
