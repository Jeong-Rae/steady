import { OverlayProvider } from 'overlay-kit'
import { expect, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { SearchSelect } from '@/s3d/SearchSelect'
import meta from '@/s3d/SearchSelect/SearchSelect.meta'
import { testTransitions } from '@tests/s3d/transitions'

testTransitions(meta, () => {
  const trigger = page.getByRole('button', { name: '도시 선택 서울' })
  const search = page.getByRole('combobox')
  const change = vi.fn()

  async function mount() {
    await render(
      <OverlayProvider>
        <SearchSelect
          label="도시 선택"
          placeholder="도시 이름 검색"
          value="seoul"
          options={[
            { value: 'seoul', label: '서울', content: '서울' },
            { value: 'busan', label: '부산', content: '부산' },
          ]}
          onChange={change}
        />
      </OverlayProvider>,
    )
  }

  async function open() {
    await mount()
    await trigger.click()
  }

  return {
    conditions: {},
    prepare: {
      닫힘: mount,
      열림: open,
      async '다음 항목'() {
        await open()
        await userEvent.keyboard('{ArrowDown}')
      },
      async 검색됨() {
        await open()
        await search.fill('부')
      },
    },
    states: {
      async 닫힘() {
        await expect.element(trigger).toHaveAttribute('aria-expanded', 'false')
        await expect.element(search).not.toBeInTheDocument()
      },
      async 호버() {
        await expect.element(trigger).toHaveStyle('background-color: rgb(229, 232, 235)')
      },
      async 열림() {
        await expect.element(search).toHaveFocus()
        await expect.element(page.getByRole('option', { name: '서울' })).toBeVisible()
        await expect.element(page.getByRole('option', { name: '부산' })).toBeVisible()
      },
      async '다음 항목'() {
        const next = page.getByRole('option', { name: '부산' })
        await expect.element(search).toHaveAttribute('aria-activedescendant', next.element().id)
        expect(change).not.toHaveBeenCalled()
      },
      async 검색됨() {
        await expect.element(page.getByRole('option')).toHaveTextContent('부산')
        await expect.element(page.getByRole('option', { name: '서울' })).not.toBeInTheDocument()
      },
      async 빈목록() {
        await expect.element(page.getByRole('status')).toHaveTextContent('검색 결과가 없어요.')
      },
    },
    events: {
      '포인터 진입': () => trigger.hover(),
      클릭: () => trigger.click(),
      검색: () => search.fill('부'),
      '없는 값 검색': () => search.fill('제주'),
      ArrowDown: () => userEvent.keyboard('{ArrowDown}'),
      Enter: () => userEvent.keyboard('{Enter}'),
      Escape: () => userEvent.keyboard('{Escape}'),
    },
    effects: {
      async '선택 전달과 초점 복원'() {
        expect(change).toHaveBeenCalledExactlyOnceWith('busan')
        await expect.element(trigger).toHaveFocus()
      },
      async '선택 유지와 초점 복원'() {
        expect(change).not.toHaveBeenCalled()
        await expect.element(trigger).toHaveFocus()
      },
    },
  }
})
