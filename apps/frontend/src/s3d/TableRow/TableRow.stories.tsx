import { documentation } from '@/s3d/documentation'
import { TableRow } from './TableRow'
import meta from './TableRow.meta'

export default { component: TableRow, ...documentation(meta) }

export const Rows = {
  render: () => (
    <dl>
      <TableRow align="space-between" left="수량" right={3} />
      <TableRow align="space-between" left="결제 금액" right="30,000원" />
      <TableRow align="left" leftRatio={30} left="배송지" right="서울" />
      <TableRow align="left" leftRatio={30} left="배송 요청" right="문 앞에 놓아 주세요." />
    </dl>
  ),
}
