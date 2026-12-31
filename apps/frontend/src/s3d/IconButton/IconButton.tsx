import type { ComponentProps } from 'react'
import { Button } from '../Button'
import { Icon } from '../Icon'

type IconButtonProps = Omit<ComponentProps<'button'>, 'children'> & {
  'aria-label': string
  icon: ComponentProps<typeof Icon>['name']
  iconSize?: number
}

export function IconButton({ icon, iconSize, ...props }: IconButtonProps) {
  return (
    <Button {...props}>
      <Icon name={icon} size={iconSize} />
    </Button>
  )
}
