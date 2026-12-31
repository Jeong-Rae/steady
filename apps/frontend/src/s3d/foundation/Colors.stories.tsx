import theme from '@/s3d/theme.css?raw'
import styles from '@/s3d/foundation/foundation.module.css'

export default { title: 'Foundation/Colors', tags: ['!autodocs'] }

const tokens = new Set([...theme.matchAll(/(--s3d-sem-[\w-]+):/g)].map(match => match[1]))

export function Colors() {
  const tokensStyle = getComputedStyle(document.documentElement)
  return (
    <main className={styles.foundation}>
      <h1>Colors</h1>
      <p>배경과 글자, 테두리 등 용도에 맞는 색상 토큰을 사용합니다.</p>
      {Array.from(tokens, token => (
        <section className={styles.swatch} key={token}>
          <span style={{ background: `var(${token})` }} />
          <code>{token}</code>
          <code>{tokensStyle.getPropertyValue(token)}</code>
        </section>
      ))}
    </main>
  )
}
