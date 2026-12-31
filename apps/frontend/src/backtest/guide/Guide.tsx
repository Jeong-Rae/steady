import { restoreFocus } from '@/backtest/dialog'
import dialogStyles from '@/backtest/dialog.module.css'
import { portalContainer } from '@/s3d/portalContainer'
import styles from '@/backtest/guide/Guide.module.css'
import * as Dialog from '@radix-ui/react-dialog'
import { BottomSheet, useBottomSheetLayout } from '@/s3d/BottomSheet'
import { overlay, type OverlayControllerComponent } from 'overlay-kit'
import type { ComponentProps } from 'react'
import { BottomActions } from '@/s3d/BottomActions'
import { Button } from '@/s3d/Button'
import { GuideContent } from '@/backtest/guide/GuideContent'

export function Guide() {
  return (
    <Button
      className={styles['guide-trigger']}
      aria-haspopup="dialog"
      onClick={({ currentTarget }) => {
        overlay.open(controller => (
          <GuideDialog controller={controller} trigger={currentTarget} />
        ))
      }}
    >
      이용 가이드
    </Button>
  )
}

type GuideDialogProps = { controller: ComponentProps<OverlayControllerComponent>; trigger: HTMLButtonElement }

function GuideDialog({ controller, trigger }: GuideDialogProps) {
  const title = '과거 투자 결과 보는 법'
  if (useBottomSheetLayout()) {
    return (
      <BottomSheet
        controller={controller}
        trigger={trigger}
        title={title}
        footer={
          <BottomActions.Single>
            <ConfirmGuideButton onClose={controller.close} />
          </BottomActions.Single>
        }
      >
        <GuideContent />
      </BottomSheet>
    )
  }

  return (
    <Dialog.Root open={controller.isOpen} onOpenChange={controller.unmount}>
      <Dialog.Portal container={portalContainer(trigger)}>
        <Dialog.Overlay className={dialogStyles.overlay} />
        <Dialog.Content
          className={`panel ${styles.dialog}`}
          onCloseAutoFocus={restoreFocus(trigger)}
        >
          <div className="row">
            <Dialog.Title>{title}</Dialog.Title>
            <CloseGuideButton />
          </div>
          <GuideContent />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function ConfirmGuideButton({ onClose }: { onClose: () => void }) {
  return <Button variant="fill" size="xlarge" onClick={onClose}>확인</Button>
}

function CloseGuideButton() {
  return (
    <Dialog.Close asChild>
      <Button>닫기</Button>
    </Dialog.Close>
  )
}
