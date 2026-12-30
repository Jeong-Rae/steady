import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import type { ComponentMeta } from './meta.types.ts'

const root = import.meta.dirname
const theme = readFileSync(root + '/theme.css', 'utf8')
const catalog = []
const files = readdirSync(root, { recursive: true, encoding: 'utf8' })
  .sort()
for (const file of files.filter(file => file.endsWith('.meta.ts'))) {
  const meta: ComponentMeta = (await import('./' + file)).default
  const { component, variants, relationships, tokens, aiHints } = meta
  const { name, category, path } = component
  if (!files.includes(name + '/' + name + '.stories.tsx'))
    throw Error(name + ' Storybook 예시 누락')
  for (const [axis, options] of Object.entries(variants.axes)) {
    for (const option of options) {
      const key = axis + '.' + option
      if (!variants.purpose[key] && !aiHints.selectionCriteria[key])
        throw Error(name + ' 용도 누락 ' + key)
    }
  }
  validateColors(name, tokens.color)
  if (!relationships.role || !relationships.keyboardSupport || !relationships.screenReader)
    throw Error(name + ' 접근성 설명 누락')
  if (aiHints.priority === 'high' && !aiHints.usage.antiPatterns.length)
    throw Error(name + ' 잘못된 사용 예시 누락')
  catalog.push({ name, category, path, keywords: aiHints.keywords, priority: aiHints.priority })
}
writeFileSync(root + '/index.json', JSON.stringify(catalog, null, 2) + '\n')

function validateColors(name: string, colors: ComponentMeta['tokens']['color']) {
  for (const [token, semantic] of Object.entries(colors)) {
    const sharedForm = ['Select', 'UnitInput', 'DatePicker'].includes(name) && token.startsWith('form-')
    if (
      (!sharedForm && !token.startsWith(name.toLowerCase() + '-')) ||
      !semantic.startsWith('--s3d-sem-') ||
      !theme.includes(semantic + ':') ||
      !theme.includes(`--s3d-comp-${token}: var(${semantic});`)
    )
      throw Error('색상 토큰 오류 ' + token)
  }
}
