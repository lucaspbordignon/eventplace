import { resolve } from 'node:path'
import { defineConfig } from '@playwright/test'

const web = 'http://127.0.0.1:3410'
const mobile = 'http://127.0.0.1:8183'

export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: 'test-results/browser',
  workers: 1,
  timeout: 60000,
  expect: { timeout: 10000 },
  use: {
    actionTimeout: 10000,
    baseURL: web,
    viewport: { width: 1280, height: 900 },
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure'
  },
  webServer: [
    {
      command: 'npm run start -w @eventplace/web -- --port 3410',
      env: {
        NEXT_TELEMETRY_DISABLED: '1',
        EVENTPLACE_DATA_DIR: resolve(`test-results/demo-${process.pid}`)
      },
      url: web,
      reuseExistingServer: false
    },
    {
      command: 'npm run start -w @eventplace/mobile -- --port 8183 --max-workers 2',
      env: { CI: '1', EXPO_OFFLINE: '1', EXPO_NO_TELEMETRY: '1', EXPO_PUBLIC_API_URL: web },
      url: mobile,
      timeout: 90000,
      reuseExistingServer: false
    }
  ]
})
