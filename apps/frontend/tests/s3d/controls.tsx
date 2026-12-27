import '../../src/s3d/theme.css'
import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { useBooleanState } from 'react-simplikit'
import { Button } from '../../src/s3d/Button'
import { Select } from '../../src/s3d/Select'
import * as Tabs from '../../src/s3d/Tabs'
import { UnitInput } from '../../src/s3d/UnitInput'

function Controls() {
  const [selected, { setTrue }] = useBooleanState()
  const [sort, setSort] = useState('recent')

  return (
    <>
      <Tabs.Root defaultValue="first">
        <Tabs.List>
          <Tabs.Trigger value="first">첫째</Tabs.Trigger>
          <Tabs.Trigger value="second">둘째</Tabs.Trigger>
        </Tabs.List>
      </Tabs.Root>
      <Select label="정렬" value={sort} options={{ recent: '최신순', oldest: '오래된순' }} onChange={setSort} />
      <Select
        label="정렬 아이콘"
        value={sort}
        options={{ recent: '최신순', oldest: '오래된순' }}
        icons={{ recent: '↓', oldest: '↑' }}
        onChange={setSort}
      />
      <UnitInput aria-label="금액" unit="원" />
      <Button appearance="soft" aria-pressed={selected} onClick={setTrue}>선택</Button>
      <Button appearance="fill">확인</Button>
      <Button appearance="fill" disabled>비활성</Button>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<Controls />)
