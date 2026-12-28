import { expect } from 'vitest'
import { render } from 'vitest-browser-react'
import { Text } from '../../src/s3d/Text'
import meta from '../../src/s3d/Text/Text.meta'
import { testTransitions } from './transitions'

testTransitions(meta, () => {
  let view: Awaited<ReturnType<typeof render>>

  function sample(props: { size?: 's'; weight?: 'semibold' }) {
    return (
      <div style={{ fontSize: 12, lineHeight: '16px', fontWeight: 700 }}>
        <Text {...props}>금액</Text>
      </div>
    )
  }

  function checkStyle(fontSize: string, lineHeight: string, fontWeight: string) {
    const text = view.getByText('금액').element()
    const style = getComputedStyle(text)
    expect(text.tagName).toBe('SPAN')
    expect(style.fontSize).toBe(fontSize)
    expect(style.lineHeight).toBe(lineHeight)
    expect(style.fontWeight).toBe(fontWeight)
  }

  return {
    conditions: {},
    prepare: {
      async '부모 스타일 상속'() {
        view = await render(sample({}))
      },
    },
    states: {
      '부모 스타일 상속': () => checkStyle('12px', '16px', '700'),
      '굵기 지정': () => checkStyle('12px', '16px', '600'),
      '크기 지정': () => checkStyle('14px', '20px', '700'),
    },
    events: {
      async 'weight 지정'() {
        await view.rerender(sample({ weight: 'semibold' }))
      },
      async 'size 지정'() {
        await view.rerender(sample({ size: 's' }))
      },
    },
    effects: {},
  }
})
