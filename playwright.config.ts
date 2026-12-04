import { defineConfig, devices } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';

// 빌드 산출물을 대상으로 테스트합니다: npm run build && npm run export:pdf && npm run test:e2e
// build:pages로 빌드하면 산출물의 <base>(/howto-portfolio/)를 읽어 그 경로 아래에서 테스트합니다.
// 4300 포트를 다른 프로그램이 쓰고 있으면 E2E_PORT=4391 npm run test:e2e처럼 포트를 바꿉니다.
const port = process.env['E2E_PORT'] ?? '4300';
const origin = `http://127.0.0.1:${port}`;

// scripts/serve-static.mjs의 readBaseHref와 같은 방식입니다. 설정 파일이 CommonJS로 불려 .mjs를 가져올 수 없습니다.
function readBaseHref(): string {
  const index = 'dist/howto-portfolio/browser/index.html';
  if (!existsSync(index)) return '/';
  return /<base href="([^"]*)"/.exec(readFileSync(index, 'utf8'))?.[1] ?? '/';
}

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: `${origin}${readBaseHref()}`,
    ...devices['Desktop Chrome'],
  },
  webServer: {
    command: 'node scripts/serve-static.mjs',
    env: { PORT: port },
    url: `${origin}/`,
    // 같은 포트에 떠 있는 다른 서버를 이 사이트로 착각하고 테스트하지 않도록 항상 새로 띄웁니다.
    reuseExistingServer: false,
  },
});
