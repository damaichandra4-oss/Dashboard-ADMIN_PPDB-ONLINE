import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import DashboardLayout from './layouts/DashboardLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import PendaftarList from './pages/PendaftarList';
import PendaftarDetail from './pages/PendaftarDetail';
import VerifikasiBerkas from './pages/VerifikasiBerkas';
import JalurKuota from './pages/JalurKuota';
import SeleksiKelulusan from './pages/SeleksiKelulusan';
import KeuanganPembayaran from './pages/KeuanganPembayaran';
import Pengumuman from './pages/Pengumuman';
import ManajemenUser from './pages/ManajemenUser';
import Pengaturan from './pages/Pengaturan';

function RoleRoute({ allowedRoles, children }) {
  const { user } = useAuth();
  const role = user?.role;
  if (!role || !allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Auth Route */}
          <Route path="/login" element={<Login />} />

          {/* Authenticated Dashboard Routes */}
          <Route path="/" element={<DashboardLayout />}>
            <Route index element={<Dashboard />} />
            <Route
              path="pendaftar"
              element={
                <RoleRoute allowedRoles={['super_admin', 'verifikator']}>
                  <PendaftarList />
                </RoleRoute>
              }
            />
            <Route
              path="pendaftar/:id"
              element={
                <RoleRoute allowedRoles={['super_admin', 'verifikator']}>
                  <PendaftarDetail />
                </RoleRoute>
              }
            />
            <Route
              path="verifikasi"
              element={
                <RoleRoute allowedRoles={['super_admin', 'verifikator']}>
                  <VerifikasiBerkas />
                </RoleRoute>
              }
            />
            <Route
              path="jalur-kuota"
              element={
                <RoleRoute allowedRoles={['super_admin']}>
                  <JalurKuota />
                </RoleRoute>
              }
            />
            <Route
              path="seleksi"
              element={
                <RoleRoute allowedRoles={['super_admin', 'verifikator']}>
                  <SeleksiKelulusan />
                </RoleRoute>
              }
            />
            <Route
              path="keuangan"
              element={
                <RoleRoute allowedRoles={['super_admin', 'keuangan']}>
                  <KeuanganPembayaran />
                </RoleRoute>
              }
            />
            <Route
              path="pengumuman"
              element={
                <RoleRoute allowedRoles={['super_admin']}>
                  <Pengumuman />
                </RoleRoute>
              }
            />
            <Route
              path="manajemen-user"
              element={
                <RoleRoute allowedRoles={['super_admin']}>
                  <ManajemenUser />
                </RoleRoute>
              }
            />
            <Route
              path="pengaturan"
              element={
                <RoleRoute allowedRoles={['super_admin']}>
                  <Pengaturan />
                </RoleRoute>
              }
            />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
