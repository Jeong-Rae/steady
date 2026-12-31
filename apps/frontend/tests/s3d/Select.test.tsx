import { OverlayProvider } from 'overlay-kit'
import { expect, vi } from 'vitest'
import { commands, page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import meta from '@/s3d/Select/Select.meta'
import { Sort } from '@tests/s3d/controls'
import { testTransitions } from '@tests/s3d/transitions'

testTransitions(meta, () => {
  const select = page.getByRole('combobox')
  const menu = page.getByRole('listbox')
  const recent = page.getByRole('option', { name: '최신순' })
  const oldest = page.getByRole('option', { name: '오래된순' })
  const change = vi.fn()
  let descriptions = false
  let icon = false
  let disabled = false
  let pointerSelected = false

  async function mount() {
    await render(
      <OverlayProvider>
        <Sort descriptions={descriptions} icon={icon} disabled={disabled} onChange={change} />
      </OverlayProvider>,
    )

    if (disabled) return

    select.element().focus()

    if (matchMedia('(forced-colors: active)').matches) {
      await expect.element(select).toHaveStyle('outline-style: solid')
    }
  }

  async function open() {
    await mount()

    await userEvent.keyboard('{Enter}')

    await expect.element(recent).toHaveFocus()
  }

  return {
    conditions: {
      '강제 색상': () => commands.emulateMedia({ forcedColors: 'active' }),
      '동작 줄이기': () => commands.emulateMedia({ reducedMotion: 'reduce' }),

      도움말() {
        descriptions = true
      },

      아이콘() {
        icon = true
      },

      '아이콘에서 마우스 선택 후'() {
        icon = true
        pointerSelected = true
      },

      disabled() {
        disabled = true
      },
    },

    prepare: {
      '목록 닫힘': mount,
      '목록 열림': open,

      async '다른 항목에 초점'() {
        await open()

        if (!pointerSelected) {
          await userEvent.keyboard('{ArrowDown}')
          return
        }

        await oldest.click()

        await expect.element(select).toHaveFocus()

        change.mockClear()

        await userEvent.keyboard('{Enter}')

        await expect.element(oldest).toHaveFocus()

        await userEvent.keyboard('{ArrowUp}')
      },
    },

    states: {
      async '목록 닫힘'() {
        await expect.element(menu).not.toBeInTheDocument()
        await expect.element(select).toHaveAttribute('aria-expanded', 'false')

        if (disabled) await expect.element(select).toBeDisabled()
        if (icon) return

        const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? '0s' : '0.12s'

        await expect.element(select).toHaveStyle('transition-duration: ' + duration)
        if (!change.mock.calls.length) await expect.element(select).toHaveTextContent('최신순')
      },

      async '목록 열림'() {
        await expect.element(menu).toBeVisible()
        await expect.element(recent).toHaveFocus()
        await expect.element(recent).toHaveAttribute('aria-selected', 'true')
        if (descriptions) await expect.element(page.getByRole('tooltip')).toHaveTextContent('최근 거래부터')

        if (!matchMedia('(forced-colors: active)').matches) {
          await expect.element(recent).toHaveStyle('color: rgb(76, 89, 215)')
        }
      },

      async '다른 항목에 초점'() {
        await expect.element(pointerSelected ? recent : oldest).toHaveFocus()

        expect(change).not.toHaveBeenCalled()
      },
    },

    events: {
      Enter: () => userEvent.keyboard('{Enter}'),
      ArrowDown: () => userEvent.keyboard('{ArrowDown}'),
      Escape: () => userEvent.keyboard('{Escape}'),
      클릭: () => select.click(),
      '다른 항목 클릭': () => oldest.click(),
      '클릭 시도': () => select.click({ force: true }),
    },

    effects: {
      async '초점 항목 설명 표시'() {
        await expect.element(page.getByRole('tooltip')).toHaveTextContent('첫 거래부터')
        expect(change).not.toHaveBeenCalled()
      },

      async '설명 닫기'() {
        await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument()
        await expect.element(select).toHaveFocus()
      },

      async '선택 항목에 초점'() {
        await expect.element(menu).toHaveStyle('animation-duration: 0.14s')
      },

      '선택 유지'() {
        expect(change).not.toHaveBeenCalled()
      },

      async '새 값 표시와 초점 복원'() {
        expect(change).toHaveBeenCalledExactlyOnceWith('oldest')

        await expect.element(select).toHaveFocus()
        await expect.element(select).toHaveTextContent('오래된순')
      },

      async '기존 값과 초점 복원'() {
        expect(change).not.toHaveBeenCalled()

        await expect.element(select).toHaveFocus()
        await expect.element(select).toHaveTextContent('최신순')
      },

      async '항목 초점 테두리 표시'() {
        await expect.element(recent).toHaveStyle('outline-style: solid')
      },

      async '애니메이션 생략'() {
        await expect.element(menu).toHaveStyle('animation-name: none')
      },

      async '새 값 표시와 초점 테두리 숨김'() {
        expect(change).toHaveBeenCalledExactlyOnceWith('oldest')

        await expect.element(select).toHaveAccessibleName('정렬: 오래된순')
        await expect.element(select).toHaveFocus()

        await expect.element(select).toHaveStyle('outline-style: none')
        await expect.element(select).toHaveStyle('box-shadow: none')
      },

      async '새 값과 초점 테두리 표시'() {
        expect(change).toHaveBeenCalledExactlyOnceWith('recent')

        await expect.element(select).toHaveAccessibleName('정렬: 최신순')
        await expect.element(select).toHaveFocus()

        await expect.element(select).not.toHaveStyle('outline-style: none')
      },
    },
  }
})
