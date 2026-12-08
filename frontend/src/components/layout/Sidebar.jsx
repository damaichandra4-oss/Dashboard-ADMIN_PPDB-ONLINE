import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FileCheck2,
  GitFork,
  GraduationCap,
  Receipt,
  Bell,
  Settings,
  LogOut,
  ChevronRight,
  ShieldCheck,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const role = user?.role || 'super_admin';

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard, roles: ['super_admin', 'verifikator', 'keuangan'] },
    { name: 'Data Siswa', path: '/pendaftar', icon: Users, roles: ['super_admin', 'verifikator'] },
    { name: 'Pemberkasan', path: '/verifikasi', icon: FileCheck2, roles: ['super_admin', 'verifikator'] },
    { name: 'Kelulusan Siswa', path: '/seleksi', icon: GraduationCap, roles: ['super_admin', 'verifikator'] },
    { name: 'Keuangan', path: '/keuangan', icon: Receipt, roles: ['super_admin', 'keuangan'] },
    { name: 'Jalur & Kuota', path: '/jalur-kuota', icon: GitFork, roles: ['super_admin'] },
    { name: 'Pengumuman', path: '/pengumuman', icon: Bell, roles: ['super_admin'] },
  ].filter((item) => item.roles.includes(role));

  const secondaryNav = [
    { name: 'Manajemen User', path: '/manajemen-user', icon: ShieldCheck, roles: ['super_admin'] },
    { name: 'Pengaturan Sistem', path: '/pengaturan', icon: Settings, roles: ['super_admin'] },
  ].filter((item) => item.roles.includes(role));

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-[#E0E5EC] border-r border-white/50 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="p-4 pb-2">
          <div className="nm-card-sm rounded-2xl px-3.5 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl nm-inset flex items-center justify-center text-[#005EA1]">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-bold text-[#171C21] text-sm tracking-tight leading-tight">PPDB ONLINE</h1>
                <p className="text-[10px] text-[#717782] font-medium">Admin Sekolah</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-[#717782] hover:text-[#171C21] lg:hidden"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Sections */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-5">
          {/* Main Menu */}
          <div>
            <p className="px-3 text-[10px] font-bold text-[#717782] uppercase tracking-wider mb-2">
              Menu Utama
            </p>
            <nav className="space-y-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => {
                      if (window.innerWidth < 1024) onClose();
                    }}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all group ${
                        isActive
                          ? 'nm-card-sm text-[#005EA1] font-bold'
                          : 'text-[#414751] hover:text-[#171C21] hover:bg-white/30'
                      }`
                    }
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4 transition-transform group-hover:scale-110" />
                      <span>{item.name}</span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* Secondary Menu */}
          {secondaryNav.length > 0 && (
            <div>
              <p className="px-3 text-[10px] font-bold text-[#717782] uppercase tracking-wider mb-2">
                Sistem &amp; Pengaturan
              </p>
              <nav className="space-y-1.5">
                {secondaryNav.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={() => {
                        if (window.innerWidth < 1024) onClose();
                      }}
                      className={({ isActive }) =>
                        `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all group ${
                          isActive
                            ? 'nm-card-sm text-[#005EA1] font-bold'
                            : 'text-[#414751] hover:text-[#171C21] hover:bg-white/30'
                        }`
                      }
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="w-4 h-4 transition-transform group-hover:scale-110" />
                        <span>{item.name}</span>
                      </div>
                    </NavLink>
                  );
                })}
              </nav>
            </div>
          )}
        </div>

        {/* User Profile Card at bottom */}
        <div className="p-4 pt-2">
          <div className="nm-card-sm rounded-2xl flex items-center justify-between gap-2.5 p-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={user?.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop&q=80'}
                alt={user?.name || 'Admin'}
                className="w-8 h-8 rounded-full object-cover ring-2 ring-white/80 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#171C21] truncate">{user?.name || 'Admin Utama'}</p>
                <div className="flex items-center gap-1 text-[10px] text-[#717782] capitalize">
                  <ShieldCheck className="w-3 h-3 text-[#005EA1] shrink-0" />
                  <span className="truncate">{user?.role?.replace('_', ' ') || 'Super Admin'}</span>
                </div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              title="Logout"
              className="p-1.5 rounded-xl nm-btn-raised text-[#414751] hover:text-[#BA1A1A] transition-colors shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
