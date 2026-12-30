import { expect } from 'vitest'
import { render } from 'vitest-browser-react'
import { ResultSection } from '../../src/s3d/ResultSection'
import meta from '../../src/s3d/ResultSection/ResultSection.meta'
import { testTransitions } from './transitions'

testTransitions(meta, () => {
  let view: Awaited<ReturnType<typeof render>>
  const title = '검색 결과가 없어요.'

  return {
    conditions: {},
    prepare: {
      async '제목'() {
        view = await render(<ResultSection title={title} />)
      },
    },
    states: {
      '제목'() {
        expect(view.getByRole('heading', { name: title }).element()).toBeVisible()
        expect(view.getByRole('button').query()).toBeNull()
      },
      '상세 안내'() {
        expect(view.getByRole('heading', { name: title }).element()).toBeVisible()
        expect(view.getByAltText('돋보기').element()).toBeVisible()
        expect(view.getByRole('img').query()).toBeNull()
        expect(view.getByText('검색어를 확인해 주세요.').element()).toBeVisible()
        expect(view.getByRole('button', { name: '다시 검색' }).element()).toBeVisible()
      },
    },
    events: {
      async '상세 정보 제공'() {
        await view.rerender(
          <ResultSection
            title={title}
            figure={<img alt="돋보기" width="24" height="24" />}
            description="검색어를 확인해 주세요."
            action={<button>다시 검색</button>}
          />,
        )
      },
    },
    effects: {},
  }
})
