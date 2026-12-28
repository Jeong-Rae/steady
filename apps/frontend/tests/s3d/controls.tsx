import '../../src/s3d/theme.css'
import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { useBooleanState } from 'react-simplikit'
import { Button } from '../../src/s3d/Button'
import { Select } from '../../src/s3d/Select'
import { SegmentedControl } from '../../src/s3d/SegmentedControl'
import { UnitInput } from '../../src/s3d/UnitInput'

function Controls() {
  const [selected, { setTrue }] = useBooleanState()
  const [sort, setSort] = useState('recent')

  return (
    <>
      <SegmentedControl defaultValue="first">
        <SegmentedControl.List>
          <SegmentedControl.Item value="first">첫째</SegmentedControl.Item>
          <SegmentedControl.Item value="second">둘째</SegmentedControl.Item>
        </SegmentedControl.List>
      </SegmentedControl>
      <Select label="정렬" value={sort} options={{ recent: '최신순', oldest: '오래된순' }} onChange={setSort} />
      <Select
        label="정렬 아이콘"
        value={sort}
        options={{ recent: '최신순', oldest: '오래된순' }}
        icons={{ recent: '↓', oldest: '↑' }}
        onChange={setSort}
      />
      <UnitInput aria-label="금액" unit="원" />
      <Button variant="weak" aria-pressed={selected} onClick={setTrue}>선택</Button>
      <Button variant="fill">확인</Button>
      <Button variant="fill" disabled>비활성</Button>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<Controls />)
