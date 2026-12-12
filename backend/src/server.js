import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { existsSync } from 'fs';
import { initDatabase, ensureDatabase } from './config/database.js';
import authRoutes from './routes/authRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import pendaftarRoutes from './routes/pendaftarRoutes.js';
import jalurRoutes from './routes/jalurRoutes.js';
import keuanganRoutes from './routes/keuanganRoutes.js';
import pengumumanRoutes from './routes/pengumumanRoutes.js';
import pengaturanRoutes from './routes/pengaturanRoutes.js';
import userRoutes from './routes/userRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// ─── CORS ───────────────────────────────────────────────────────────────────
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Health Check ────────────────────────────────────────────────────────────
app.get('/api/health', async (req, res) => {
  await ensureDatabase();
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'PPDB Online Admin API'
  });
});

// ─── Ensure DB initialized on serverless cold start ──────────────────────────
app.use('/api', async (req, res, next) => {
  await ensureDatabase();
  next();
});

// ─── Static: file upload hasil ───────────────────────────────────────────────
const uploadsPath = process.env.VERCEL
  ? '/tmp/uploads'
  : path.resolve(__dirname, '../uploads');
app.use('/uploads', express.static(uploadsPath));

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/pendaftar', pendaftarRoutes);
app.use('/api/jalur', jalurRoutes);
app.use('/api/keuangan', keuanganRoutes);
app.use('/api/pengumuman', pengumumanRoutes);
app.use('/api/pengaturan', pengaturanRoutes);
app.use('/api/users', userRoutes);
app.use('/api/upload', uploadRoutes);

// ─── Error Handler ───────────────────────────────────────────────────────────
app.use(errorHandler);

// ─── Serve React Frontend (Local Single-Port Mode, skipped on Vercel) ────────
if (!process.env.VERCEL) {
  const distPath = path.resolve(__dirname, '../../frontend/dist');

  if (existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log(`📦 Frontend React siap di: ${distPath}`);
  } else {
    console.warn(`⚠️  Frontend dist tidak ditemukan di: ${distPath}`);
    console.warn(`   Jalankan: cd frontend && npm run build`);
  }

  app.listen(PORT, '0.0.0.0', async () => {
    console.log(`\n=======================================================`);
    console.log(`🚀 PPDB Online berjalan di port ${PORT}`);
    console.log(`🌐 Buka browser: http://localhost:${PORT}`);
    console.log(`📡 API endpoint: http://localhost:${PORT}/api`);
    console.log(`=======================================================\n`);
    await initDatabase();
  });
}

export default app;
