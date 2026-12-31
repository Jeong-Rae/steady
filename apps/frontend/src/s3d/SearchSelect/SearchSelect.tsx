import { autoUpdate, flip, offset, shift, useFloating } from '@floating-ui/react-dom'
import * as Dialog from '@radix-ui/react-dialog'
import { overlay, useOverlayData } from 'overlay-kit'
import { useId, useState, type ReactNode, type ChangeEventHandler } from 'react'
import { buildContext, useInputState } from 'react-simplikit'
import { Input } from '@/s3d/Input'
import styles from '@/s3d/SearchSelect/SearchSelect.module.css'

type SearchSelectProps = {
  label: string
  placeholder: string
  value: string
  options: { value: string; label: string; content: ReactNode }[]
  onChange: (value: string) => void
}

export function SearchSelect(props: SearchSelectProps) {
  const id = useId()
  const expanded = !!useOverlayData()[id]?.isOpen
  const selected = props.options.find(option => option.value === props.value)
  return (
    <button
      className={styles.trigger}
      type="button"
      aria-label={props.label + ' ' + (selected?.label ?? props.value)}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      onClick={({ currentTarget }) => {
        if (expanded) return overlay.unmount(id)
        overlay.open(({ unmount }) => (
          <SearchMenu {...props} trigger={currentTarget} close={unmount} />
        ), { overlayId: id })
      }}
    >
      {selected?.content ?? props.value}
    </button>
  )
}

function SearchMenu({ trigger, close, options, label, placeholder, value, onChange }: SearchSelectProps & {
  trigger: HTMLButtonElement
  close: () => void
}) {
  const list = useId()
  const [query, search] = useInputState()
  const [index, setIndex] = useState(0)
  const keyword = query.trim().toLowerCase()
  const matches = options.filter(item => item.label.toLowerCase().includes(keyword))
  const { refs, floatingStyles } = useFloating({
    elements: { reference: trigger },
    strategy: 'fixed',
    placement: 'bottom-start',
    middleware: [offset(6), flip(), shift({ padding: 8 })],
    whileElementsMounted: autoUpdate,
  })

  function choose(next: string) {
    if (value !== next) onChange(next)
    close()
  }

  return (
    <Dialog.Root open modal={false} onOpenChange={close}>
      <Dialog.Content
        ref={refs.setFloating}
        style={floatingStyles}
        className={styles.menu}
        aria-describedby={undefined}
        onInteractOutside={event => {
          if (trigger.contains(event.target as Node)) event.preventDefault()
        }}
        onCloseAutoFocus={event => {
          event.preventDefault()
          if (document.activeElement === document.body) trigger.focus({ preventScroll: true })
        }}
      >
        <Dialog.Title asChild><span hidden>{label}</span></Dialog.Title>
        <SearchResults {...{ list, matches, index, value, choose, setIndex }}>
          <SearchInput placeholder={placeholder} query={query} onSearch={search} />
          <SearchList label={label} />
        </SearchResults>
      </Dialog.Content>
    </Dialog.Root>
  )
}

const [SearchResults, useSearchResults] = buildContext<{
  list: string
  matches: SearchSelectProps['options']
  index: number
  value: string
  choose: (value: string) => void
  setIndex: (index: number) => void
}>('SearchResults')

type SearchInputProps = {
  placeholder: string
  query: string
  onSearch: ChangeEventHandler<HTMLInputElement>
}

function SearchInput({ placeholder, query, onSearch }: SearchInputProps) {
  const { list, matches, index, setIndex, choose } = useSearchResults()

  return (
    <Input
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 검색란에서 별도 목록의 활성 항목을 제어합니다.
      role="combobox"
      aria-label={placeholder}
      aria-controls={list}
      aria-expanded="true"
      aria-autocomplete="list"
      aria-activedescendant={matches[index] && list + '-' + index}
      placeholder={placeholder}
      value={query}
      onChange={event => {
        onSearch(event)
        setIndex(0)
      }}
      onKeyDown={event => {
        if (event.nativeEvent.isComposing || !matches.length) return
        if (event.key === 'Enter') return choose(matches[index].value)
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
        event.preventDefault()
        const step = event.key === 'ArrowDown' ? 1 : -1
        const next = (index + step + matches.length) % matches.length
        setIndex(next)
        document.getElementById(list + '-' + next)?.scrollIntoView({ block: 'nearest' })
      }}
    />
  )
}

function SearchList({ label }: { label: string }) {
  const { list, matches } = useSearchResults()

  return (
    <>
      {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 기본 select는 검색란에 초점을 유지할 수 없습니다. */}
      <div role="listbox" aria-label={label} id={list} className={styles.list}>
        {matches.map((option, i) => <SearchOption key={option.value} option={option} position={i} />)}
      </div>
      {!matches.length && <output>검색 결과가 없어요.</output>}
    </>
  )
}

type SearchOptionProps = { option: SearchSelectProps['options'][number]; position: number }

function SearchOption({ option, position }: SearchOptionProps) {
  const { list, index, value, setIndex, choose } = useSearchResults()

  return (
    <button
      type="button"
      tabIndex={-1}
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 로고와 설명을 포함한 항목을 검색란에서 선택합니다.
      role="option"
      id={list + '-' + position}
      aria-label={option.label}
      aria-selected={value === option.value}
      data-active={index === position || undefined}
      onPointerMove={() => setIndex(position)}
      onClick={() => choose(option.value)}
    >
      {option.content}
    </button>
  )
}
