import './Trades.css'
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
} from '@tanstack/react-table'
import { ChevronLeft, ChevronRight, Download } from 'lucide-react'
import { Button } from '../../s3d/Button'
import { dateText, amount, type Fill } from '../model'

const side = (f: Fill) => (f.side === 'BUY' ? '매수' : '매도')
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
function download(fills: Fill[]) {
  const lines = fills.map((f) => [f.date, side(f), f.price, f.quantity, f.price * f.quantity].join(','))
  const link = document.createElement('a')
  link.href = URL.createObjectURL(
    new Blob(['\uFEFF체결일,구분,체결가,수량,거래 금액\r\n' + lines.join('\r\n')], {
      type: 'text/csv;charset=utf-8',
    }),
  )
  link.download = 'Steady-005930-체결내역.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

export function Trades({ fills }: { fills: Fill[] }) {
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
        <Button onClick={() => download(fills)} disabled={!fills.length}>
          <Download size={17} />
          CSV 다운로드
        </Button>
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
                    <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {table.getPageCount() > 1 ? (
            <div className="pages">
              <Button
                aria-label="이전 페이지"
                disabled={!table.getCanPreviousPage()}
                onClick={() => table.previousPage()}
              >
                <ChevronLeft />
              </Button>
              {table.getState().pagination.pageIndex + 1} / {table.getPageCount()}
              <Button
                aria-label="다음 페이지"
                disabled={!table.getCanNextPage()}
                onClick={() => table.nextPage()}
              >
                <ChevronRight />
              </Button>
            </div>
          ) : null}
        </>
      ) : (
        <p>이 기간에 체결된 거래가 없어요.</p>
      )}
    </section>
  )
}
