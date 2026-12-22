import { Download } from 'lucide-react'
import { Button } from '~/Button'
import type { Fill } from '../model'
import { side } from './side'

function download(fills: Fill[]) {
  const lines = fills.map((f) =>
    [f.date, side(f), f.price, f.quantity, f.price * f.quantity].join(','),
  )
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

export function DownloadTradesButton({ fills }: { fills: Fill[] }) {
  return (
    <Button className="download-trades" onClick={() => download(fills)} disabled={!fills.length}>
      <Download size={17} />
      CSV 다운로드
    </Button>
  )
}
