import sizes from '../sizes.css?raw'
import './foundation.css'

export default { title: 'Foundation/Typography', tags: ['!autodocs'] }

export function Scale() {
  const tokens = [...sizes.matchAll(/--font-([\w-]+):/g)].reverse()
  const styles = getComputedStyle(document.documentElement)
  return (
    <main className="foundation">
      <h1>Typography</h1>
      <p>Pretendard Variable을 사용합니다. 글자 크기와 줄 높이는 같은 단계로 맞춥니다.</p>
      {tokens.map(([, size]) => {
        const font = '--font-' + size
        const leading = '--leading-' + size
        return (
          <section key={font}>
            <code>{font} · {styles.getPropertyValue(font)} / {leading} · {styles.getPropertyValue(leading)}</code>
            <p style={{ fontSize: `var(${font})`, lineHeight: `var(${leading})` }}>
              오늘의 평가 자산 12,345,678원
            </p>
          </section>
        )
      })}
    </main>
  )
}
