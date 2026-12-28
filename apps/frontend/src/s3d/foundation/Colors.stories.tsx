import theme from '../theme.css?raw'
import './foundation.css'

export default { title: 'Foundation/Colors', tags: ['!autodocs'] }

export function Colors() {
  const tokens = new Set([...theme.matchAll(/(--s3d-sem-[\w-]+):/g)].map(match => match[1]))
  const styles = getComputedStyle(document.documentElement)
  return (
    <main className="foundation">
      <h1>Colors</h1>
      <p>배경과 글자, 테두리 등 용도에 맞는 색상 토큰을 사용합니다.</p>
      {Array.from(tokens, token => (
        <section className="swatch" key={token}>
          <span style={{ background: `var(${token})` }} />
          <code>{token}</code>
          <code>{styles.getPropertyValue(token)}</code>
        </section>
      ))}
    </main>
  )
}
