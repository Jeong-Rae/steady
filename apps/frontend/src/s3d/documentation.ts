import { mapValues } from 'es-toolkit'
import type { ComponentMeta } from './meta.types'

export function documentation({ component, props, relationships, variants, aiHints }: ComponentMeta) {
  const description = [
    component.description,
    `\`import { ${component.name} } from '~/${component.name}'\``,
    ...Object.entries(variants.purpose).map(([key, purpose]) => `- **${key}** · ${purpose}`),
    ...aiHints.usage.antiPatterns.map(({ scenario, reason, alternative }) =>
      `**피할 상황** · ${scenario} (${reason})\n\n**대안** · ${alternative}`),
    `**접근성** · ${relationships.role} · ${relationships.keyboardSupport} · ${relationships.screenReader}`,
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
