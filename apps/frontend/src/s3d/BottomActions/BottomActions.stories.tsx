import { Button } from '@/s3d/Button'
import { documentation } from '@/s3d/documentation'
import { BottomActions, FixedBottomActions } from '@/s3d/BottomActions/BottomActions'
import meta from '@/s3d/BottomActions/BottomActions.meta'

export default { component: BottomActions, ...documentation(meta) }

const confirm = <Button variant="fill" size="xlarge">확인</Button>
const cancel = <Button variant="weak" size="xlarge">취소</Button>

export function Single() {
  return <BottomActions.Single>{confirm}</BottomActions.Single>
}

export function Double() {
  return <BottomActions.Double leftButton={cancel} rightButton={confirm} />
}

export function Fixed() {
  return (
    <div style={{ minHeight: '150vh' }}>
      <label>이름 <input /></label>
      <FixedBottomActions topAccessory="입력한 이름을 확인해 주세요.">{confirm}</FixedBottomActions>
    </div>
  )
}

export function HideOnScroll() {
  return (
    <div style={{ minHeight: '200vh' }}>
      아래로 스크롤하면 작업이 숨겨지고 위로 스크롤하면 다시 표시됩니다.
      <FixedBottomActions.Double hideOnScroll leftButton={cancel} rightButton={confirm} />
    </div>
  )
}

const fixedPreview = { docs: { story: { inline: false, height: '320px' } } }
Fixed.parameters = fixedPreview
HideOnScroll.parameters = fixedPreview
