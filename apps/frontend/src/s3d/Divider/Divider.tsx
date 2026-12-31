import styles from '@/s3d/Divider/Divider.module.css'

export function Divider({ decorative = false }: { decorative?: boolean }) {
  return <hr className={styles.line} aria-hidden={decorative} />
}
