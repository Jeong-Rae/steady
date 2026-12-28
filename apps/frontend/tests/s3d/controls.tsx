import '../../src/s3d/theme.css'
import { useState } from 'react'
import { useBooleanState } from 'react-simplikit'
import { Button } from '../../src/s3d/Button'
import { Select } from '../../src/s3d/Select'

export function Controls({ onChange, onClick }: { onChange?: (value: string) => void; onClick?: () => void }) {
  const [selected, { setTrue }] = useBooleanState()
  const [sort, setSort] = useState('recent')

  function change(value: string) {
    onChange?.(value)
    setSort(value)
  }

  return (
    <>
      <Select label="정렬" value={sort} options={{ recent: '최신순', oldest: '오래된순' }} onChange={change} />
      <Select
        label="정렬 아이콘"
        value={sort}
        options={{ recent: '최신순', oldest: '오래된순' }}
        icons={{ recent: '↓', oldest: '↑' }}
        onChange={change}
      />
      <Button variant="weak" aria-pressed={selected} onClick={() => { onClick?.(); setTrue() }}>선택</Button>
      <Button variant="fill">확인</Button>
    </>
  )
}
