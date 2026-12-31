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
import { ScrollArea } from '@/s3d/ScrollArea'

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
  const title = '백테스트 이용 가이드'
  const guide = (
    <ScrollArea label="가이드 본문" scrollFog>
      <div className={styles.guide}>
        <Dialog.Description>
          과거에 이 전략으로 투자했다면 자산이 어떻게 변했을지 계산해요. 조건을 바꾼 뒤 백테스트
          실행을 눌러 주세요.
        </Dialog.Description>
        <h3>이동평균선 교차</h3>
        <p>
          단기선이 장기선을 위로 통과하면 다음 거래일 시가에 사고, 아래로 통과하면 팔아요. 시작일
          전에도 장기 기간만큼의 일봉이 필요해요.
        </p>
        <h3>매수 후 보유</h3>
        <p>첫 거래일 시가에 살 수 있는 만큼 사고 마지막 거래일 종가로 평가해요.</p>
        <h3>평가 자산 차트</h3>
        <p>
          거래일을 선택하면 그날의 마감 평가액과 일일 손익을 볼 수 있어요. 기본 모양인 영역은
          거래일별 마감 평가액을 선으로 연결하고 아래를 채워요.
        </p>
        <p>
          레인지바는 직전 거래일 마감 평가액부터 당일 마감 평가액까지를 막대로 보여 줘요.
          첫날에는 초기 투자금에서 시작해요. 캔들은 시가에 주문을 체결한 뒤의
          시작·최고·최저·마감 평가액을 보여 줘요. 베이스라인은 초기 투자금을 기준으로
          그 위와 아래를 다른 색으로 표시해요.
        </p>
        <h3>최대 낙폭(MDD)</h3>
        <p>
          투자 중 자산이 이전 최고점에서 가장 많이 하락한 비율이에요. 초기 투자금도 최고점 계산에
          포함해요.
        </p>
        <h3>데이터와 계산 기준</h3>
        <p>선택한 종목의 한국투자증권 일봉을 사용해요. 종목별로 최대 10년을 선택할 수 있어요. 시작일 전 일봉이 부족한 경우 매수 후 보유 전략으로 전체 기간을 계산할 수 있어요.</p>
        <p>삼성전자는 2018년 5월 4일부터 기존 1주가 50주로 거래됐어요. 주가와 체결 수량은 분할 후 기준으로 표시해요. 분할 전에는 50주 단위로 매수하고 거래정지일은 건너뛰어요.</p>
        <p>수수료, 세금, 배당은 반영하지 않아요. 과거 수익률이 미래 수익을 보장하지 않아요.</p>
      </div>
    </ScrollArea>
  )

  if (useBottomSheetLayout()) {
    return (
      <BottomSheet
        controller={controller}
        trigger={trigger}
        title={title}
        footer={
          <BottomActions.Single>
            <Button variant="fill" size="xlarge" onClick={controller.close}>확인</Button>
          </BottomActions.Single>
        }
      >
        {guide}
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
            <Dialog.Close asChild>
              <Button>닫기</Button>
            </Dialog.Close>
          </div>
          {guide}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
