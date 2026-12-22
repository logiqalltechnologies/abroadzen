// ============================================================
// app.js
// Root-level entrypoint for cPanel Phusion Passenger compatibility
// ============================================================

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Ensure .env variables are loaded into process.env before Astro SSR boots
// (preserves any variables already injected by cPanel Node.js App UI)
try {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      const val = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
      if (key && !(key in process.env)) {
        process.env[key] = val;
      }
    }
  }
} catch (envErr) {
  console.warn('[cPanel Startup Warning]: Could not parse .env file:', envErr?.message || envErr);
}

import('./dist/server/entry.mjs').catch(err => {
  console.error('[cPanel Startup Error]: Failed to import dist/server/entry.mjs', err);
  process.exit(1);
});
