import { overlay, OverlayProvider } from 'overlay-kit'
import { Button } from '../Button'
import { documentation } from '../documentation'
import { BottomSheet } from './BottomSheet'
import meta from './BottomSheet.meta'

export default { component: BottomSheet, ...documentation(meta) }

export function Guide() {
  return (
    <OverlayProvider>
      <Button onClick={({ currentTarget }) => overlay.open(controller => (
        <BottomSheet
          controller={controller}
          trigger={currentTarget}
          title="기간 선택"
          footer={<Button variant="fill" onClick={controller.close}>확인</Button>}
        >
          시작일과 종료일을 달력에서 선택하거나 숫자로 입력하세요.
        </BottomSheet>
      ))}>기간 선택 안내</Button>
    </OverlayProvider>
  )
}
