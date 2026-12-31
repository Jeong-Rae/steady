import { mapValues } from 'es-toolkit'
import type { ComponentMeta } from '@/s3d/meta.types'

export function documentation({ component, props, behavior, relationships, variants, aiHints }: ComponentMeta) {
  const description = [
    `**S3D / ${component.layer}**`,
    component.description,
    `\`import { ${component.name} } from '@/s3d/${component.name}'\``,
    ...Object.entries(variants.purpose).map(([key, purpose]) => `- **${key}** · ${purpose}`),
    ...aiHints.usage.antiPatterns.map(({ scenario, reason, alternative }) =>
      `**피할 상황** · ${scenario} (${reason})\n\n**대안** · ${alternative}`),
    `**접근성** · ${relationships.role} · ${relationships.keyboardSupport} · ${relationships.screenReader}`,
    '### UI 상태',
    `초기 상태는 **${behavior.initial}**입니다.`,
    Object.entries(behavior.states).map(([state, description]) =>
      `- **${state}** · ${description}`).join('\n'),
    '### 상태 전이',
    behavior.transitions.map(({ from, event, condition, to, effect }) =>
      `- **${from}** > ${event}${condition ? ' (' + condition + ')' : ''} > **${to}**${effect ? ' (' + effect + ')' : ''}`).join('\n'),
  ].join('\n\n')

  return {
    parameters: { docs: { description: { component: description } } },
    argTypes: mapValues(props, (prop, key) => ({
      description: prop.description,
      ...(prop.type && {
        control: prop.type === 'boolean' && !key.includes('.') ? 'boolean' : false,
        type: { name: 'other' as const, value: prop.type, required: prop.required ?? false },
      }),
      table: {
        ...(prop.type && { type: { summary: prop.type } }),
        ...(prop.defaultValue && { defaultValue: { summary: prop.defaultValue } }),
      },
    })),
  }
}
