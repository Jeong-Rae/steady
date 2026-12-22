import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Table } from '@tanstack/react-table'
import { Button } from '~/Button'
import type { Fill } from '../model'

export function TradePagination({ table }: { table: Table<Fill> }) {
  if (table.getPageCount() <= 1) return null
  return (
    <nav className="pages" aria-label="거래 내역 페이지">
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
    </nav>
  )
}
