import styles from './HelpBubble.module.css'

export function HelpBubble({ id, description }: { id?: string; description: string }) {
  return (
    <span id={id} className={styles.bubble}>
      {description.replace(/([,.]) +/g, '$1\n')}
    </span>
  )
}
