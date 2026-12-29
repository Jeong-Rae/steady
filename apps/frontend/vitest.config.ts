import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'

type Media = { forcedColors?: 'active' | 'none', reducedMotion?: 'reduce' | 'no-preference' }

declare module 'vitest/browser' {
  interface BrowserCommands {
    emulateMedia(options: Media): Promise<void>
  }
}

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    projects: [
      { extends: true, test: { name: 'unit', include: ['tests/unit/**/*.test.{ts,tsx}'] } },
      {
        extends: true,
        test: {
          name: 's3d',
          include: ['tests/s3d/**/*.test.{ts,tsx}'],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
            commands: {
              emulateMedia: ({ page }, options: Media) => page.emulateMedia(options),
            },
          },
        },
      },
    ],
  },
})
