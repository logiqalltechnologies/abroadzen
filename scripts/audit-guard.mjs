import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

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
  let baseUrl = process.env.AUDIT_BASE_URL || 'http://localhost:4321';
  let spawned = null;

  if (!process.env.AUDIT_BASE_URL && !(await isServerUp(baseUrl))) {
    const started = await startTempServer(4331);
    spawned = started.child;
    baseUrl = started.baseUrl;
  }

  const failures = [];
  const fail = (msg) => failures.push(msg);

  try {
    const publicRoutes = [
      '/',
      '/find-experts',
      '/universities',
      '/jobs',
      '/tours',
      '/pr-residency',
      '/ai-tools',
      '/planner',
      '/community',
      '/contact',
      '/visas',
      '/support',
      '/terms',
      '/privacy',
    ];

    const forbiddenPatterns = [
      { label: 'Signed in as', re: /Signed in as/i },
      { label: 'TravlTik', re: /TravlTik/ },
      { label: '100% Visa', re: /100%\s*(?:student\s*)?visa/i },
      { label: '100% SUCCESS', re: /100%\s*SUCCESS/i },
      { label: 'Zero Hallucinations', re: /Zero Hallucinations/i },
      { label: 'raw *(All milestone', re: /\*\(All milestone/i },
      { label: 'Preparing encrypted authentication', re: /Preparing encrypted authentication/i },
      { label: 'Experts Experts', re: /Experts\s+Experts/ },
      { label: 'Universities Universities', re: /Universities\s+Universities/ },
      { label: 'Coming Soon', re: /Coming Soon/i },
    ];

    const pageHtml = new Map();

    for (const route of publicRoutes) {
      const res = await fetch(`${baseUrl}${route}`);
      if (res.status !== 200) {
        fail(`${route}: expected HTTP 200, got ${res.status}`);
        continue;
      }
      const html = await res.text();
      pageHtml.set(route, html);
      for (const pat of forbiddenPatterns) {
        if (pat.re.test(html)) {
          fail(`${route}: forbidden string matched (${pat.label})`);
        }
      }
      const optionCount = (html.match(/<option\b/gi) || []).length;
      if (optionCount > 34) {
        fail(`${route}: <option> count ${optionCount} exceeds limit (34)`);
      }
    }

    // Specific /planner checks
    const plannerHtml = pageHtml.get('/planner') || '';
    if (!plannerHtml.includes('name="az-build"')) fail('/planner: missing az-build marker');
    if (!(pageHtml.get('/') || '').includes('name="az-build"')) fail('/: missing az-build marker');
    const subtitleCount = (plannerHtml.match(/Everything you need for visas, immigration, and global mobility\./g) || []).length;
    if (subtitleCount !== 1) fail(`/planner: hero subtitle count is ${subtitleCount}, expected 1`);
    const trustCount = (plannerHtml.match(/Milestone Payments Protection/g) || []).length;
    if (trustCount < 1 || trustCount > 2) fail(`/planner: trust strip Milestone Payments Protection count is ${trustCount}`);
    if (/Chardham|JOIN DISCORD/i.test(plannerHtml)) fail('/planner: Chardham or JOIN DISCORD still present');

    // Specific /universities checks
    const univHtml = pageHtml.get('/universities') || '';
    if (/COUNTRIES 20\+ SPACES|Real DB/i.test(univHtml)) fail('/universities: COUNTRIES 20+ SPACES or Real DB present');

    // Specific /tours checks
    const toursHtml = pageHtml.get('/tours') || '';
    if (!toursHtml.includes('Refund Policy')) fail('/tours: missing Refund Policy footer link');
    if (/★\s*5(?!\.0)/.test(toursHtml)) fail('/tours: found raw ★ 5 without .0');

    // Specific /jobs checks
    const jobsHtml = pageHtml.get('/jobs') || '';
    if (/Tech Innovations Inc\.|DataViz GmbH|Royal Dubai Hospital/.test(jobsHtml)) {
      fail('/jobs: dummy employer names still present');
    }
    if (/>1,240<|>980</.test(jobsHtml)) fail('/jobs: hardcoded 1,240 / 980 facet counts still present');

    // Specific /community checks
    const commHtml = pageHtml.get('/community') || '';
    if (/Joined • Click to Leave/.test(commHtml)) fail('/community: logged-out SSR shows Joined • Click to Leave');

    // Check /login & /signup
    for (const authRoute of ['/login', '/signup']) {
      const res = await fetch(`${baseUrl}${authRoute}`);
      if (res.status !== 200) {
        fail(`${authRoute}: expected HTTP 200, got ${res.status}`);
        continue;
      }
      const xRobots = (res.headers.get('x-robots-tag') || '').toLowerCase();
      if (!xRobots.includes('noindex')) {
        fail(`${authRoute}: missing X-Robots-Tag noindex header`);
      }
      const html = await res.text();
      if (!/noindex,\s*nofollow/i.test(html)) {
        fail(`${authRoute}: missing meta robots noindex, nofollow`);
      }
      if (authRoute === '/login') {
        if (!html.includes('id="login-email"') || !html.includes('Continue with Google')) {
          fail('/login: email input or Continue with Google missing from SSR HTML');
        }
        if (/Preparing encrypted authentication|Opening Secure Sign In/i.test(html)) {
          fail('/login: placeholder loader still present in SSR HTML');
        }
      }
    }

    // Check private routes noindex headers
    for (const priv of ['/traveller/dashboard', '/service-provider/dashboard', '/admin', '/checkout', '/job-drives', '/job-drives/canada']) {
      const res = await fetch(`${baseUrl}${priv}`, { redirect: 'manual' });
      const xRobots = (res.headers.get('x-robots-tag') || '').toLowerCase();
      if (!xRobots.includes('noindex')) {
        fail(`${priv}: missing X-Robots-Tag noindex header`);
      }
      if (priv.startsWith('/job-drives')) {
        if (res.status !== 200) {
          fail(`${priv}: expected HTTP 200 coming-soon page, got ${res.status}`);
        } else {
          const html = await res.text();
          if (!/noindex,\s*nofollow/i.test(html)) fail(`${priv}: missing meta robots noindex, nofollow`);
          if (!html.includes('Recruitment drives coming soon')) fail(`${priv}: missing coming soon heading`);
          if (!html.includes('href="/jobs"')) fail(`${priv}: missing link to /jobs`);
          const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
          if (titleMatch && /LMIA|salary|vacanc|verified/i.test(titleMatch[1])) {
            fail(`${priv}: title contains forbidden claim: ${titleMatch[1]}`);
          }
          if (/LMIA|987|1,020/i.test(html)) {
            fail(`${priv}: contains forbidden job-drive claim (LMIA/987/1,020)`);
          }
        }
      }
    }

    // Check /expert/db_2 and /expert/d1
    for (const expRoute of ['/expert/db_2', '/expert/d1']) {
      const expRes = await fetch(`${baseUrl}${expRoute}`);
      const expHtml = await expRes.text();
      if (!/noindex,\s*nofollow/i.test(expHtml)) {
        fail(`${expRoute}: missing noindex, nofollow meta`);
      }
      if (/ICCRC-R123456/.test(expHtml)) {
        fail(`${expRoute}: outdated ICCRC-R123456 reg id still present`);
      }
      if (expRoute === '/expert/db_2' && /\(0 Reviews\)/i.test(expHtml)) {
        fail('/expert/db_2: still showing (0 Reviews)');
      }
    }

    // Check /api/experts hygiene & deduplication
    const expApiRes = await fetch(`${baseUrl}/api/experts`);
    if (!expApiRes.ok) {
      fail(`/api/experts: HTTP ${expApiRes.status}`);
    } else {
      const expJson = await expApiRes.json();
      const experts = Array.isArray(expJson.experts) ? expJson.experts : [];
      const soulCount = experts.filter((e) => /soul/i.test(e.name || '')).length;
      const travelPlayCount = experts.filter((e) => /travel\s*(and\s*)?play/i.test(e.name || '')).length;
      if (soulCount > 1) fail(`/api/experts: duplicate Soul Overseas entries (${soulCount})`);
      if (travelPlayCount > 1) fail(`/api/experts: duplicate Travel and Play entries (${travelPlayCount})`);
      for (const bad of ['Manager Office', 'Technicalshrek123', 'sucess visas']) {
        if (experts.some((e) => (e.name || '').toLowerCase() === bad.toLowerCase())) {
          fail(`/api/experts: forbidden test/typo expert present (${bad})`);
        }
      }
    }

    // Check /api/community/messages test accounts
    const commApiRes = await fetch(`${baseUrl}/api/community/messages`);
    if (!commApiRes.ok) {
      fail(`/api/community/messages: HTTP ${commApiRes.status}`);
    } else {
      const commText = await commApiRes.text();
      if (/D Tejas|DT SF|Ecom RTX|Futurniq 1021|FF Gaming 1818|God Op|he lk/i.test(commText)) {
        fail('/api/community/messages: test seeker accounts leaked into community roster');
      }
    }

    // Check /sitemap.xml
    const smRes = await fetch(`${baseUrl}/sitemap.xml`);
    if (!smRes.ok) {
      fail(`/sitemap.xml: HTTP ${smRes.status}`);
    } else {
      const smXml = await smRes.text();
      if (smXml.includes('/expert/2<') || smXml.includes('/expert/5<')) {
        fail('/sitemap.xml: archived/test expert IDs (2 or 5) present');
      }
    }

    if (failures.length > 0) {
      console.error('❌ AUDIT GUARD FAILED:\n' + failures.map((f) => `  - ${f}`).join('\n'));
      process.exitCode = 1;
    } else {
      console.log(`✅ AUDIT GUARD PASSED (${publicRoutes.length} public routes, auth/private headers, experts DB, community roster, sitemap verified against ${baseUrl})`);
    }
  } finally {
    if (spawned) spawned.kill();
  }
}

main().catch((err) => {
  console.error('❌ AUDIT GUARD CRASHED:', err);
  process.exit(1);
});
