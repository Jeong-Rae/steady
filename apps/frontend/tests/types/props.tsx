import { Money } from '@/backtest/Money'
import { Percentage } from '@/backtest/Percentage'
import { format } from '@/backtest/format'
import { Button } from '~/Button'
import { Select } from '~/Select'
import { SegmentedControl } from '~/SegmentedControl'

const options = { recent: '최신순', oldest: '오래된순' }
const onChange = (value: string) => value

export const valid = [
  <Money value={0} unit="원" />,
  <Money value={undefined} format={format.profit} />,
  <Percentage ratio={0} format={format.returnRate} />,
  <Button variant="weak" pressed={false}>기간</Button>,
  <Button aria-pressed="mixed" aria-label="전체 선택" />,
  <SegmentedControl value="recent" onChange={onChange} />,
  <SegmentedControl defaultValue="recent" />,
  <Select label="정렬" options={options} value="recent" onChange={onChange} />,
]

export const invalid = [
  // @ts-expect-error 금액은 단위 또는 금액 형식 필수
  <Money value={100} />,
  // @ts-expect-error 비율에 금액 형식 사용 불가
  <Percentage ratio={0.1} format={format.profit} />,
  // @ts-expect-error 선택 상태의 출처는 하나만 허용
  <Button variant="weak" pressed aria-pressed={false} />,
  // @ts-expect-error 선택 표시를 제공하는 weak 버튼에만 허용
  <Button variant="fill" pressed />,
  // @ts-expect-error 제어값과 초기값을 동시에 지정할 수 없음
  <SegmentedControl value="recent" defaultValue="oldest" onChange={onChange} />,
  // @ts-expect-error 제어 모드는 변경 경로 필수
  <SegmentedControl value="recent" />,
  // @ts-expect-error 선택지에 없는 키
  <Select label="정렬" options={options} value="popular" onChange={onChange} />,
  // @ts-expect-error 아이콘 모드에서는 모든 선택지의 아이콘 필수
  <Select label="정렬" options={options} value="recent" icons={{ recent: '↓' }} onChange={onChange} />,
]
