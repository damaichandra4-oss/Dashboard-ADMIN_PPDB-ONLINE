import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GraduationCap, Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/common/Button';

export default function Login() {
  const navigate = useNavigate();
  const { login, loading } = useAuth();

  const [email, setEmail] = useState('admin@ppdb.ac.id');
  const [password, setPassword] = useState('superadmin123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email || !password) {
      setErrorMessage('Harap isi email dan kata sandi Anda.');
      return;
    }

    const res = await login(email, password);
    if (res.success) {
      navigate('/');
    } else {
      setErrorMessage(res.message || 'Login gagal. Periksa kembali email dan password.');
    }
  };

  const handleQuickDemo = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  return (
    <div className="min-h-screen bg-[#E0E5EC] flex items-center justify-center p-4 selection:bg-[#005EA1] selection:text-white">
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md"
      >
        {/* Main Neumorphic Card */}
        <div className="nm-card rounded-3xl p-8 sm:p-10 relative">
          {/* Header & Logo */}
          <div className="text-center mb-7">
            <div className="w-16 h-16 rounded-full nm-card-sm text-[#005EA1] mx-auto flex items-center justify-center mb-4">
              <GraduationCap className="w-8 h-8" />
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full nm-inset text-[11px] font-semibold text-[#006D40] mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#006D40]" />
              <span>Back-Office PPDB</span>
            </div>

            <h1 className="text-2xl font-bold text-[#171C21] tracking-tight">Portal Admin PPDB</h1>
            <p className="text-xs text-[#717782] mt-1">Sistem Penerimaan Peserta Didik Baru T.A 2025/2026</p>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-5 p-3 rounded-xl nm-inset text-[#BA1A1A] text-xs flex items-center gap-2 font-medium"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </motion.div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-[#171C21]">Alamat Email</label>
                <span className="text-[11px] text-[#717782]">Wajib diisi</span>
              </div>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#717782] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@ppdb.ac.id"
                  className="w-full pl-10 pr-4 py-2.5 nm-inset rounded-xl text-sm text-[#171C21] placeholder-[#717782] focus:outline-none transition-all"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-[#171C21]">Kata Sandi</label>
                <span className="text-[11px] text-[#005EA1] hover:underline cursor-pointer font-medium">
                  Lupa Password?
                </span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#717782] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 nm-inset rounded-xl text-sm text-[#171C21] placeholder-[#717782] focus:outline-none transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="p-1.5 rounded-lg text-[#717782] hover:text-[#171C21] absolute right-2.5 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none text-[#414751] font-medium">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-[#B8C2D1] text-[#005EA1] focus:ring-[#005EA1] w-4 h-4"
                />
                <span>Ingat Saya di Perangkat Ini</span>
              </label>
              <span className="inline-flex items-center gap-1 text-[#717782]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#006D40]" /> Sesi Aman
              </span>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              className="w-full mt-2 font-semibold"
              icon={ArrowRight}
              iconPosition="right"
            >
              Masuk ke Dashboard
            </Button>
          </form>

          {/* Quick Demo Account Switcher */}
          <div className="mt-6 pt-5 border-t border-[#CBD5E1]">
            <p className="text-[10px] font-bold text-[#717782] uppercase tracking-wider text-center mb-2.5">
              Akun Uji Coba Cepat
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleQuickDemo('admin@ppdb.ac.id', 'superadmin123')}
                className="px-2 py-2 rounded-xl nm-btn-raised text-[11px] font-semibold text-[#171C21] hover:text-[#005EA1]"
              >
                Super Admin
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemo('verif@ppdb.ac.id', 'verifikator123')}
                className="px-2 py-2 rounded-xl nm-btn-raised text-[11px] font-semibold text-[#171C21] hover:text-[#005EA1]"
              >
                Verifikator
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemo('tatausaha@ppdb.ac.id', 'keuangan123')}
                className="px-2 py-2 rounded-xl nm-btn-raised text-[11px] font-semibold text-[#171C21] hover:text-[#005EA1]"
              >
                Keuangan
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
