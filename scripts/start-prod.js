/**
 * PPDB Online - Production Startup Script
 * 
 * Mode: SATU PORT (http://localhost:5000)
 * - Build React frontend ke frontend/dist/
 * - Jalankan Express backend yang serve dist/ sekaligus
 * - Tidak perlu Vite dev server
 */

import { spawn, execSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import { existsSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);
const rootDir    = path.resolve(__dirname, '..');
const isWin      = process.platform === 'win32';
const npmCmd     = isWin ? 'npm.cmd' : 'npm';

console.log('\x1b[36m╔════════════════════════════════════════════════════╗\x1b[0m');
console.log('\x1b[36m║   🎓 PPDB Online - Integrasi Satu Port (5000)      ║\x1b[0m');
console.log('\x1b[36m╚════════════════════════════════════════════════════╝\x1b[0m\n');

const distPath = path.join(rootDir, 'frontend', 'dist');
const needBuild = !existsSync(distPath) || process.argv.includes('--rebuild');

// ── 1. Build React frontend jika belum ada atau diminta rebuild ───────────────
if (needBuild) {
  console.log('\x1b[33m📦 Build React frontend...\x1b[0m');
  try {
    execSync(`${npmCmd} run build`, {
      cwd: path.join(rootDir, 'frontend'),
      stdio: 'inherit',
      shell: true
    });
    console.log('\x1b[32m✅ Build selesai!\x1b[0m\n');
  } catch (err) {
    console.error('\x1b[31m❌ Build gagal! Periksa error di atas.\x1b[0m');
    process.exit(1);
  }
} else {
  console.log('\x1b[32m✅ Frontend dist sudah ada, skip build. (pakai --rebuild untuk paksa rebuild)\x1b[0m\n');
}

// ── 2. Jalankan Express backend (serve API + frontend dist) ──────────────────
console.log('\x1b[36m🚀 Menjalankan server PPDB pada http://localhost:5000 ...\x1b[0m\n');

const backendProc = spawn('node', ['src/server.js'], {
  cwd: path.join(rootDir, 'backend'),
  stdio: 'inherit',
  shell: false
});

backendProc.on('error', (err) => {
  console.error('\x1b[31m❌ Gagal menjalankan backend:', err.message, '\x1b[0m');
  process.exit(1);
});

backendProc.on('exit', (code) => {
  if (code !== 0 && code !== null) {
    console.error(`\x1b[31m❌ Backend berhenti dengan kode: ${code}\x1b[0m`);
  }
  process.exit(code || 0);
});

// Graceful shutdown
function cleanup() {
  console.log('\n\x1b[33m[PPDB] Menghentikan server...\x1b[0m');
  try {
    if (isWin && backendProc.pid) {
      spawn('taskkill', ['/pid', backendProc.pid.toString(), '/T', '/F'], { shell: true });
    } else {
      backendProc.kill('SIGTERM');
    }
  } catch (_) {}
  process.exit(0);
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
