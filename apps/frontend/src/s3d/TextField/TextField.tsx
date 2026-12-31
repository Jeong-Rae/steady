import { useId, type ComponentProps, type ReactNode } from 'react'
import { Field } from '@/s3d/Field'
import { Input } from '@/s3d/Input'
import styles from '@/s3d/TextField/TextField.module.css'

type TextFieldProps = ComponentProps<typeof Input> & {
  label: string
  help?: ReactNode
  actions?: ReactNode
}

export function TextField({ label, help, actions, id, className, ...input }: TextFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const description = [input['aria-describedby'], help && inputId + '-help'].filter(Boolean).join(' ')

  return (
    <Field label={label} htmlFor={inputId} help={help} className={className}>
      <div className={styles.controls}>
        <Input {...input} id={inputId} aria-describedby={description || undefined} />
        {actions}
      </div>
    </Field>
  )
}
