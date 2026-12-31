import { BottomActions } from '@/s3d/BottomActions'
import { overlay, OverlayProvider } from 'overlay-kit'
import { Button } from '@/s3d/Button'
import { documentation } from '@/s3d/documentation'
import { BottomSheet } from '@/s3d/BottomSheet/BottomSheet'
import meta from '@/s3d/BottomSheet/BottomSheet.meta'

export default { component: BottomSheet, ...documentation(meta) }

export function Guide() {
  return (
    <OverlayProvider>
      <Button onClick={({ currentTarget }) => overlay.open(controller => (
        <BottomSheet
          controller={controller}
          trigger={currentTarget}
          title="기간 선택"
          footer={<BottomActions.Single><Button variant="fill" size="xlarge" onClick={controller.close}>확인</Button></BottomActions.Single>}
        >
          시작일과 종료일을 달력에서 선택하거나 숫자로 입력하세요.
        </BottomSheet>
      ))}>기간 선택 안내</Button>
    </OverlayProvider>
  )
}
