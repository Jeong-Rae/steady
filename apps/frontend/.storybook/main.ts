import type { StorybookConfig } from '@storybook/react-vite'
export default {
  framework: '@storybook/react-vite',
  features: { docgenServer: true },
  stories: [
    '../src/s3d/foundation/*.stories.tsx',
    { directory: '../src/s3d', files: '[A-Z]*/[A-Z]*.stories.tsx', titlePrefix: 'Components' },
  ],
  addons: ['@storybook/addon-docs'],
} satisfies StorybookConfig
