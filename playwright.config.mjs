import { defineConfig, devices } from '@playwright/test'

const URL = 'http://localhost:3100'

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  use: { baseURL: URL },
  webServer: {
    command: 'npm run build && npm run start -- -p 3100',
    url: URL,
    timeout: 120_000,
  },
  projects: [
    { name: 'small phone', use: { ...devices['Pixel 7'], viewport: { width: 320, height: 568 } } },
    { name: 'Android', use: devices['Pixel 7'] },
    { name: 'iPhone', use: devices['iPhone 14'] },
    { name: 'iPhone sideways', use: devices['iPhone 14 landscape'] },
    { name: 'iPad', use: devices['iPad Mini'] },
    { name: 'desktop', use: devices['Desktop Chrome'] },
  ],
})
