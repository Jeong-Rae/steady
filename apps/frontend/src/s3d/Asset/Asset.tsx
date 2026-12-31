import styles from '@/s3d/Asset/Asset.module.css'

type AssetProps = {
  src: string
  size: number
  color?: 'currentColor' | 'original'
}

export function Asset({ src, size, color = 'currentColor' }: AssetProps) {
  if (color === 'original') {
    return <img src={src} width={size} height={size} alt="" aria-hidden="true" />
  }

  return (
    <span
      aria-hidden="true"
      className={styles.asset}
      style={{ width: size, height: size, maskImage: `url("${src}")` }}
    />
  )
}
