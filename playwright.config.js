import { defineConfig } from '@playwright/test'

const PORT = 4321

export default defineConfig({
  testDir: './e2e',
  outputDir: './e2e/hasil/artefak',
  globalSetup: './e2e/global-setup.js',
  fullyParallel: true,
  workers: 3,
  timeout: 90_000,
  expect: { timeout: 5_000 },
  reporter: [['list'], ['html', { outputFolder: 'e2e/hasil/laporan', open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    channel: 'msedge',
    actionTimeout: 7_000,
    viewport: { width: 1280, height: 800 },
  },
  webServer: {
    // Build khusus tes. URL API diarahkan ke host palsu, jadi MockAPI tim tidak pernah tersentuh.
    command: `npx vite build --outDir node_modules/.e2e-dist && npx vite preview --outDir node_modules/.e2e-dist --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    env: { VITE_API_BASE_URL: 'http://mockapi.test/api/v1' },
    reuseExistingServer: false,
    timeout: 120_000,
  },
})
