import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import Color from 'colorjs.io'

const theme = readFileSync(new URL('../src/s3d/theme.css', import.meta.url), 'utf8')
const hex = new Map(
  [...theme.matchAll(/--([\w-]+):\s*(#[\da-f]{6});/gi)].map(([, key, value]) => [key, value]),
)

for (const palette of ['epv', 'grey', 'red', 'blue', 'green']) {
  for (const step of [50, 100, 200, 300, 400, 500, 600, 700, 800, 900]) {
    color(palette + '-' + step)
  }
}

function color(key) {
  assert.ok(hex.has(key), 'HEX 값 누락: ' + key)
  return new Color(hex.get(key)).to('oklch')
}

// 채도가 낮은 회색도 색상각을 유지해 보간한 뒤 sRGB로 반올림한다.
function checkMix(key, from, to, ratio) {
  const mixed = color(from).mix(color(to), ratio, { space: 'oklch' })
  const expected = mixed.to('srgb').toString({ format: 'hex', collapse: false }).toUpperCase()
  assert.equal(hex.get(key), expected, key + ' 보간 결과는 ' + expected)
}

checkMix('canvas', 'grey-100', 'grey-50', 0.34)
checkMix('muted', 'grey-600', 'grey-700', 0.18)

// 색상은 OKLCH에서 조정하고 대비는 최종 색의 상대 휘도로 판정한다.
for (const key of ['epv-700', 'red-700', 'green-800', 'blue-800', 'muted', 'blue-700', 'epv-500']) {
  const minimum = key === 'blue-700' || key === 'epv-500' ? 3 : 4.5
  const ratio = color(key).contrast(color('paper'), 'WCAG21')
  assert.ok(ratio >= minimum, key + ' 대비 부족: ' + ratio.toFixed(2))
}
