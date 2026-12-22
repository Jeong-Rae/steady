import './Trades.css'
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
} from '@tanstack/react-table'
import { DownloadTradesButton } from './DownloadTradesButton'
import { TradePagination } from './TradePagination'
import { side } from './side'
import { dateText, amount, type Fill } from '../model'

const columns: ColumnDef<Fill>[] = [
  { header: '체결일', accessorFn: (f) => dateText(f.date) },
  {
    header: '구분',
    cell: ({ row }) => (
      <span className={'badge ' + (row.original.side === 'BUY' ? 'buy' : 'sell')}>
        {side(row.original)}
      </span>
    ),
  },
  { header: '체결가', accessorFn: (f) => amount(f.price) + '원' },
  { header: '수량', accessorFn: (f) => amount(f.quantity) + '주' },
  { header: '거래 금액', accessorFn: (f) => amount(f.quantity * f.price) + '원' },
]

export function Trades({ fills }: { fills: Fill[] }) {
  // oxlint-disable-next-line react/incompatible-library -- React Compiler를 사용하지 않아 테이블을 자동으로 메모하지 않습니다.
  const table = useReactTable({
    columns,
    data: fills,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 6, pageIndex: 0 } },
  })
  return (
    <section className="panel trades">
      <div className="row">
        <h2>
          거래 내역 <small>{fills.length}건</small>
        </h2>
        <DownloadTradesButton fills={fills} />
      </div>
      {fills.length ? (
        <>
          <table aria-label="거래 내역">
            <thead>
              <tr>
                {table.getHeaderGroups()[0].headers.map((h) => (
                  <th key={h.id}>{flexRender(h.column.columnDef.header, h.getContext())}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <TradePagination table={table} />
        </>
      ) : (
        <p>이 기간에 체결된 거래가 없어요.</p>
      )}
    </section>
  )
}
