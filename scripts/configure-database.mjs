import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const VALID_PROVIDERS = new Set(['postgresql', 'sqlite']);

function normalizeProvider(val) {
  if (!val) return '';
  const cleaned = val.replace(/['"]/g, '').trim().toLowerCase();
  if (cleaned === 'postgres') return 'postgresql';
  return VALID_PROVIDERS.has(cleaned) ? cleaned : '';
}

function providerFromUrl(dbUrl) {
  if (!dbUrl) return '';
  const cleaned = dbUrl.replace(/['"]/g, '').trim();
  if (cleaned.startsWith('postgres://') || cleaned.startsWith('postgresql://')) {
    return 'postgresql';
  }
  if (cleaned.startsWith('file:') || cleaned.endsWith('.db') || cleaned.startsWith('libsql://')) {
    return 'sqlite';
  }
  return '';
}

// 1. Determine provider
let provider = '';
const args = process.argv.slice(2);
for (const arg of args) {
  if (arg.startsWith('--provider=')) {
    provider = normalizeProvider(arg.split('=')[1]);
  }
}

// Fallback to env variable
if (!provider) {
  // 1. Check actual environment variables first (works on Vercel / CI)
  if (process.env.DATABASE_PROVIDER) {
    provider = normalizeProvider(process.env.DATABASE_PROVIDER);
    if (!provider) {
      console.warn(`[DB Configure] Ignoring invalid DATABASE_PROVIDER="${process.env.DATABASE_PROVIDER}".`);
    }
  }
  if (!provider && process.env.DATABASE_URL) {
    provider = providerFromUrl(process.env.DATABASE_URL);
  }
}

// 2. Fall back to reading .env.local (local dev only)
if (!provider) {
  const envPath = path.join(__dirname, '../.env.local');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');

    const providerLine = envContent.split('\n').find(line => line.startsWith('DATABASE_PROVIDER='));
    if (providerLine) {
      provider = normalizeProvider(providerLine.split('=').slice(1).join('='));
    }

    if (!provider) {
      const dbUrlLine = envContent.split('\n').find(line => line.startsWith('DATABASE_URL='));
      if (dbUrlLine) {
        provider = providerFromUrl(dbUrlLine.split('=').slice(1).join('='));
      }
    }
  }
}

// Default to postgresql if not found — sqlite default was causing Vercel build corruption
if (!provider) {
  provider = 'postgresql';
  console.warn('[DB Configure] DATABASE_URL / DATABASE_PROVIDER not found — defaulting to postgresql. Set these env vars on Vercel.');
}

console.log(`[DB Configure] Target database provider: ${provider}`);

// 2. Rewrite schema.prisma datasource provider
const schemaPath = path.join(__dirname, '../prisma/schema.prisma');
if (fs.existsSync(schemaPath)) {
  let schemaContent = fs.readFileSync(schemaPath, 'utf8');
  
  // Replace:
  // datasource db {
  //   provider = "..."
  // }
  const datasourceRegex = /(datasource\s+db\s*{[\s\S]*?provider\s*=\s*")([^"]+)("[[\s\S]*?})/g;
  if (datasourceRegex.test(schemaContent)) {
    schemaContent = schemaContent.replace(datasourceRegex, `$1${provider}$3`);
    fs.writeFileSync(schemaPath, schemaContent, 'utf8');
    console.log(`[DB Configure] Updated schema.prisma provider to: "${provider}"`);
  } else {
    // Try simpler match if formatting differs
    const simpleRegex = /provider\s*=\s*"[^"]+"/;
    if (simpleRegex.test(schemaContent)) {
      schemaContent = schemaContent.replace(simpleRegex, `provider = "${provider}"`);
      fs.writeFileSync(schemaPath, schemaContent, 'utf8');
      console.log(`[DB Configure] Updated provider using fallback match to: "${provider}"`);
    } else {
      console.warn(`[DB Configure] Could not find datasource provider in schema.prisma`);
    }
  }
} else {
  console.error(`[DB Configure] schema.prisma not found at ${schemaPath}`);
}

// 3. Run prisma generate to update client files
try {
  console.log(`[DB Configure] Running prisma generate...`);
  execSync('npx prisma generate', { stdio: 'inherit' });
} catch (e) {
  console.error('[DB Configure] prisma generate failed:', e.message);
  process.exit(1);
}

// 4. Automatically push schema to database if DATABASE_URL is configured (env or .env.local)
const envLocalPath = path.join(__dirname, '../.env.local');
const hasLocalDbUrl =
  fs.existsSync(envLocalPath) &&
  fs
    .readFileSync(envLocalPath, 'utf8')
    .split('\n')
    .some((line) => /^\s*DATABASE_URL\s*=\s*.+/.test(line));

if (process.env.DATABASE_URL || hasLocalDbUrl) {
  try {
    console.log('[DB Configure] Running prisma db push...');
    execSync('npx prisma db push', { stdio: 'inherit' });
  } catch (e) {
    console.warn('[DB Configure] prisma db push failed (skipping):', e.message);
  }
} else {
  console.log('[DB Configure] Skipping prisma db push (DATABASE_URL not set).');
}
