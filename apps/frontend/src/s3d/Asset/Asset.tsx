import styles from './Asset.module.css'

type AssetProps = {
  src: string
  size: number
}

export function Asset({ src, size }: AssetProps) {
  return (
    <span
      aria-hidden="true"
      className={styles.asset}
      style={{ width: size, height: size, maskImage: `url("${src}")` }}
    />
  )
}
