/**
 * PPDB Online - Development Startup Script
 * 
 * Mode: DUA PORT (hot-reload)
 * - Backend: http://localhost:5000  (Express API)
 * - Frontend: http://localhost:5173 (Vite dev server, proxy /api → 5000)
 * 
 * Untuk akses dari jaringan: http://<IP-komputer>:5173
 */

import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);
const rootDir    = path.resolve(__dirname, '..');
const isWin      = process.platform === 'win32';
const npmCmd     = isWin ? 'npm.cmd' : 'npm';

console.log('\x1b[32m╔════════════════════════════════════════════════════╗\x1b[0m');
console.log('\x1b[32m║   🎓 PPDB Online - Development Mode (Hot Reload)   ║\x1b[0m');
console.log('\x1b[32m╚════════════════════════════════════════════════════╝\x1b[0m');
console.log('\x1b[33m📌 Backend API : http://localhost:5000\x1b[0m');
console.log('\x1b[33m📌 Frontend Web: http://localhost:5173\x1b[0m');
console.log('\x1b[90m   (Untuk produksi satu port: npm start)\x1b[0m\n');

function prefixStream(stream, prefix, colorCode) {
  let buffer = '';
  stream.on('data', (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split('\n');
    buffer = lines.pop();
    for (const line of lines) {
      if (line.trim().length > 0) {
        console.log(`${colorCode}${prefix}\x1b[0m ${line}`);
      }
    }
  });
}

// 1. Start Backend
const backendProc = spawn(npmCmd, ['run', 'dev'], {
  cwd: path.join(rootDir, 'backend'),
  shell: true
});
prefixStream(backendProc.stdout, '[Backend]', '\x1b[36m');
prefixStream(backendProc.stderr, '[Backend ERR]', '\x1b[31m');

// 2. Start Frontend (Vite)
const frontendProc = spawn(npmCmd, ['run', 'dev'], {
  cwd: path.join(rootDir, 'frontend'),
  shell: true
});
prefixStream(frontendProc.stdout, '[Frontend]', '\x1b[35m');
prefixStream(frontendProc.stderr, '[Frontend ERR]', '\x1b[33m');

function cleanup() {
  console.log('\n\x1b[33m[PPDB] Menghentikan semua server...\x1b[0m');
  try {
    if (isWin) {
      if (backendProc.pid)  spawn('taskkill', ['/pid', backendProc.pid.toString(),  '/T', '/F'], { shell: true });
      if (frontendProc.pid) spawn('taskkill', ['/pid', frontendProc.pid.toString(), '/T', '/F'], { shell: true });
    } else {
      backendProc.kill('SIGTERM');
      frontendProc.kill('SIGTERM');
    }
  } catch (_) {}
  process.exit(0);
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
process.on('exit', cleanup);
