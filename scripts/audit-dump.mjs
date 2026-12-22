import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const ROUTES = [
  '/',
  '/find-experts',
  '/universities',
  '/jobs',
  '/tours',
  '/pr-residency',
  '/planner',
  '/ai-tools',
  '/community',
  '/login',
  '/signup',
  '/contact',
  '/escrow',
  '/pricing',
];

const FORBIDDEN_PATTERNS = [
  { label: 'Dummy expert Arjun Mehta', re: /Arjun Mehta/i },
  { label: 'Dummy expert Priya Sharma', re: /Priya Sharma/i },
  { label: 'Dummy expert Karthik Reddy', re: /Karthik Reddy/i },
  { label: 'Dummy expert Deepa Nair', re: /Deepa Nair/i },
  { label: 'ICCRC-R123456', re: /ICCRC-R123456/i },
  { label: '12,480 verified reviews', re: /12,480 verified reviews/i },
  { label: '850+ Verified Immigration Experts', re: /850\+ Verified Immigration Experts/i },
  { label: '1,420+ online', re: /1,420\+\s*(?:students\s*&\s*expats\s*)?online/i },
  { label: '99.4% Visa Approval Rate', re: /99\.4%\s*Visa Approval Rate/i },
  { label: '100% Escrow Milestone Protection Guarantee', re: /100% Escrow Milestone Protection Guarantee/i },
  { label: 'Test user FF Gaming 1818', re: /FF Gaming 1818/i },
  { label: 'Test user God Op', re: /\bGod Op\b/i },
  { label: 'Test user Ecom RTX', re: /\bEcom RTX\b/i },
  { label: 'Test user DT SF', re: /\bDT SF\b/i },
];

function stripHtmlToVisibleText(html) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function loadEnv() {
  const env = { ...process.env };
  const envPath = path.join(rootDir, '.env');
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^([A-Za-z0-9_]+)=(.*)$/);
      if (m && !env[m[1]]) {
        env[m[1]] = m[2].trim().replace(/^['"]|['"]$/g, '');
      }
    }
  }
  return env;
}

async function isServerUp(baseUrl) {
  try {
    const r = await fetch(`${baseUrl}/robots.txt`);
    return r.ok;
  } catch {
    return false;
  }
}

async function startTempServer(port) {
  const entry = path.join(rootDir, 'dist', 'server', 'entry.mjs');
  if (!fs.existsSync(entry)) {
    throw new Error('dist/server/entry.mjs not found. Run `npm run build` first.');
  }
  const env = { ...loadEnv(), PORT: String(port), HOST: '127.0.0.1' };
  const child = spawn('node', [entry], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  const baseUrl = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 40; i++) {
    if (await isServerUp(baseUrl)) return { child, baseUrl };
    await new Promise((r) => setTimeout(r, 250));
  }
  child.kill();
  throw new Error('Timed out waiting for SSR server to boot.');
}

async function main() {
  const argUrl = process.argv.find((a) => /^https?:\/\//i.test(a));
  let baseUrl = argUrl || process.env.AUDIT_BASE_URL || 'https://www.abroadzen.com';
  let spawned = null;

  if (baseUrl.includes('localhost') || baseUrl.includes('127.0.0.1')) {
    if (!(await isServerUp(baseUrl))) {
      const started = await startTempServer(4332);
      spawned = started.child;
      baseUrl = started.baseUrl;
    }
  }

  let totalFlags = 0;

  try {
    console.log(`=== AUDIT DUMP: ${baseUrl} ===\n`);
    for (const route of ROUTES) {
      const url = `${baseUrl}${route}?nocache=${Date.now()}`;
      const res = await fetch(url, { redirect: 'manual' });
      const html = await res.text();
      const visible = stripHtmlToVisibleText(html);
      const flags = [];

      for (const pat of FORBIDDEN_PATTERNS) {
        if (pat.re.test(visible) || pat.re.test(html)) {
          flags.push(pat.label);
        }
      }
      if (flags.length > 0) totalFlags += flags.length;

      console.log(`--- ROUTE: ${route} ---`);
      console.log(`STATUS: ${res.status}`);
      console.log(`CACHE-CONTROL: ${res.headers.get('cache-control') || '(none)'}`);
      console.log(`X-ROBOTS-TAG: ${res.headers.get('x-robots-tag') || '(none)'}`);
      console.log(`FLAGS: ${flags.length > 0 ? flags.join(', ') : 'NONE'}`);
      console.log(`TEXT (first 3500 chars):\n${visible.slice(0, 3500)}\n`);
    }

    if (totalFlags > 0) {
      console.error(`\n❌ AUDIT DUMP FOUND ${totalFlags} FLAG(S).`);
      process.exitCode = 1;
    } else {
      console.log(`✅ AUDIT DUMP CLEAN (${ROUTES.length} routes inspected, 0 forbidden flags).`);
    }
  } finally {
    if (spawned) spawned.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
