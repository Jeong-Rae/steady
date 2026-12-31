import * as Dialog from '@radix-ui/react-dialog'
import { overlay } from 'overlay-kit'
import type { MouseEvent, Ref } from 'react'
import { Button } from '@/s3d/Button'
import { portalContainer } from '@/s3d/portalContainer'
import { restoreFocus } from '@/backtest/dialog'
import dialogStyles from '@/backtest/dialog.module.css'
import styles from '@/backtest/performance/ChartPanel/ChartPanel.module.css'

type ExpandChartButtonProps = {
  instrumentName: string
  chartRef: Ref<HTMLDivElement>
  rangeRef: Ref<HTMLDivElement>
}

export function ExpandChartButton(props: ExpandChartButtonProps) {
  function expandChart({ currentTarget }: MouseEvent<HTMLButtonElement>) {
    overlay.open(({ isOpen, unmount }) => (
      <ExpandedChartDialog
        open={isOpen}
        onClose={unmount}
        trigger={currentTarget}
        {...props}
      />
    ))
  }

  return <Button aria-haspopup="dialog" onClick={expandChart}>차트 확대</Button>
}

type ExpandedChartDialogProps = ExpandChartButtonProps & {
  open: boolean
  onClose: () => void
  trigger: HTMLButtonElement
}

function ExpandedChartDialog({ open, onClose, trigger, chartRef, rangeRef, instrumentName }: ExpandedChartDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onClose}>
      <Dialog.Portal container={portalContainer(trigger)}>
        <Dialog.Overlay className={dialogStyles.overlay} />
        <Dialog.Content
          className={`panel ${styles['performance-chart']} ${styles.enlarged}`}
          aria-describedby={undefined}
          onCloseAutoFocus={restoreFocus(trigger)}
        >
          <div className={`row ${styles['chart-title']}`}>
            <Dialog.Title>{instrumentName}</Dialog.Title>
            <div className={styles['value-ranges']} ref={rangeRef} />
            <CollapseChartButton />
          </div>
          <div className={styles['chart-area']} ref={chartRef} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function CollapseChartButton() {
  return (
    <Dialog.Close asChild>
      <Button>차트 축소</Button>
    </Dialog.Close>
  )
}
