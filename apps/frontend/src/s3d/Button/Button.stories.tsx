import { Button } from '@/s3d/Button/Button'
import { documentation } from '@/s3d/documentation'
import meta from '@/s3d/Button/Button.meta'

const docs = documentation(meta)
export default {
  component: Button,
  ...docs,
  argTypes: {
    ...docs.argTypes,
    asChild: { control: false },
    pressed: { ...docs.argTypes.pressed, if: { arg: 'variant', eq: 'weak' } },
    'aria-pressed': { control: false },
  },
}

export const Primary = { args: { variant: 'fill', children: '실행', disabled: false } }
export const Loading = { args: { variant: 'fill', loading: true, children: '계산 중…' } }
export function Sizes() {
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
      {meta.variants.axes.size.map(size => <Button key={size} variant="fill" size={size}>{size}</Button>)}
    </div>
  )
}
export const Secondary = { args: { variant: 'weak', children: '다시 시도' } }
export const Selected = { args: { variant: 'weak', pressed: true, children: '3개월' } }
export const Toolbar = { args: { variant: 'ghost', children: '초기화' } }
