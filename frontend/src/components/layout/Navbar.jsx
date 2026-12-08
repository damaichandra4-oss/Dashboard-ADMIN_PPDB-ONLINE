import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  Bell,
  Calendar,
  Sparkles,
  ChevronDown,
  User,
  Settings,
  LogOut,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Navbar({ onOpenSidebar }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const notifications = [
    { id: 1, title: 'Berkas Baru Masuk', desc: 'Ahmad Farhan mengunggah revisi Kartu Keluarga', time: '10 mnt lalu', unread: true },
    { id: 2, title: 'Pembayaran Dikonfirmasi', desc: 'Invoice INV-2025-002 Rp 150.000 lunas', time: '45 mnt lalu', unread: true },
    { id: 3, title: 'Kuota Jalur Zonasi', desc: 'Kuota Zonasi telah terisi mencapai 79%', time: '2 jam lalu', unread: false },
  ];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/pendaftar?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#E0E5EC]/90 backdrop-blur-md border-b border-white/40 px-4 sm:px-6 flex items-center justify-between gap-4">
      {/* Left: Mobile hamburger & Search bar */}
      <div className="flex items-center gap-3 flex-1 max-w-xl">
        <button
          onClick={onOpenSidebar}
          className="p-2 rounded-xl nm-btn-raised text-[#414751] lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>

        <form onSubmit={handleSearchSubmit} className="relative w-full max-w-md hidden sm:block">
          <Search className="w-4 h-4 text-[#717782] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari data pendaftar, NISN, no registrasi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 nm-inset rounded-xl text-xs sm:text-sm text-[#171C21] placeholder-[#717782] focus:outline-none transition-all"
          />
        </form>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-3">
        {/* Active Academic Year Badge */}
        <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full nm-card-sm text-[#171C21] text-xs font-semibold">
          <Calendar className="w-3.5 h-3.5 text-[#005EA1]" />
          <span>T.A 2025/2026</span>
          <span className="w-1 h-1 rounded-full bg-[#005EA1]"></span>
          <span className="text-[#414751] font-medium">Gelombang 1</span>
        </div>

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2.5 rounded-xl nm-btn-raised text-[#414751] hover:text-[#171C21] transition-colors"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#BA1A1A] ring-2 ring-[#E0E5EC]"></span>
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 nm-card rounded-2xl py-3 z-50">
              <div className="px-4 pb-2 border-b border-[#CBD5E1] flex items-center justify-between">
                <span className="text-xs font-bold text-[#171C21]">Notifikasi</span>
                <span className="text-[11px] nm-inset text-[#005EA1] px-2.5 py-0.5 rounded-full font-semibold">2 Baru</span>
              </div>
              <div className="divide-y divide-[#CBD5E1]/50 max-h-72 overflow-y-auto">
                {notifications.map((n) => (
                  <div key={n.id} className="p-3 hover:bg-white/30 cursor-pointer transition-colors">
                    <p className="text-xs font-semibold text-[#171C21]">{n.title}</p>
                    <p className="text-[11px] text-[#414751] mt-0.5 line-clamp-1">{n.desc}</p>
                    <span className="text-[10px] text-[#717782] mt-1 block">{n.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-2xl nm-btn-raised transition-colors"
          >
            <img
              src={user?.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop&q=80'}
              alt={user?.name || 'Admin'}
              className="w-8 h-8 rounded-full object-cover ring-2 ring-white/80"
            />
            <div className="text-left hidden lg:block leading-tight">
              <p className="text-xs font-bold text-[#171C21] max-w-[120px] truncate">{user?.name || 'Admin Utama'}</p>
              <p className="text-[10px] text-[#717782] capitalize">{user?.role?.replace('_', ' ') || 'Admin'}</p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#717782] hidden lg:block" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-48 nm-card rounded-2xl py-1.5 z-50">
              <div className="px-4 py-2 border-b border-slate-100 lg:hidden">
                <p className="text-xs font-semibold text-slate-800">{user?.name}</p>
                <p className="text-[10px] text-slate-400">{user?.email}</p>
              </div>
              <button
                onClick={() => {
                  setShowProfileMenu(false);
                  navigate('/pengaturan');
                }}
                className="w-full px-4 py-2 text-left text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
              >
                <Settings className="w-4 h-4 text-slate-400" />
                <span>Pengaturan Akun</span>
              </button>
              <button
                onClick={() => {
                  setShowProfileMenu(false);
                  logout();
                  navigate('/login');
                }}
                className="w-full px-4 py-2 text-left text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2"
              >
                <LogOut className="w-4 h-4 text-rose-500" />
                <span>Keluar (Logout)</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
