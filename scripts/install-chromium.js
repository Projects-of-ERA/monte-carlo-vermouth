import { execSync } from 'node:child_process';

const isVercel = process.env.VERCEL === '1';

if (isVercel) {
  console.log('Vercel environment detected. Skipping Playwright Chromium installation.');
} else {
  console.log('Local environment detected. Installing Playwright Chromium.');

  execSync('npx playwright install chromium', {
    stdio: 'inherit',
  });
}
