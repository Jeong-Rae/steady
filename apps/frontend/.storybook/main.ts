import components from '../src/s3d/index.json' with { type: 'json' }
import type { StorybookConfig } from '@storybook/react-vite'
export default {
  framework: '@storybook/react-vite',
  features: { docgenServer: true },
  stories: [
    '../src/s3d/foundation/*.stories.tsx',
    ...components.map(({ name, layer }) => ({
      directory: '../src/s3d/' + name,
      files: name + '.stories.tsx',
      titlePrefix: 'Components/' + layer,
    })),
  ],
  addons: ['@storybook/addon-docs'],
} satisfies StorybookConfig
