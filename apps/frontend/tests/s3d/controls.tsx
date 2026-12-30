import { useState } from 'react'
import { useBooleanState } from 'react-simplikit'
import { Button } from '../../src/s3d/Button'
import { Select } from '../../src/s3d/Select'

export function Toggle({ onClick }: { onClick: () => void }) {
  const [selected, { setTrue }] = useBooleanState()

  function select() {
    setTrue()
    onClick()
  }

  return <Button variant="weak" pressed={selected} onClick={select}>선택</Button>
}

export function Sort({ icon, disabled, descriptions, onChange }: {
  descriptions?: boolean
  icon: boolean
  disabled: boolean
  onChange: (value: string) => void
}) {
  const [sort, setSort] = useState<'recent' | 'oldest'>('recent')

  function change(value: 'recent' | 'oldest') {
    setSort(value)
    onChange(value)
  }

  return (
    <Select
      label="정렬"
      value={sort}
      disabled={disabled}
      options={{ recent: '최신순', oldest: '오래된순' }}
      descriptions={descriptions ? { recent: '최근 거래부터', oldest: '첫 거래부터' } : undefined}
      icons={icon ? { recent: '↓', oldest: '↑' } : undefined}
      onChange={change}
    />
  )
}
