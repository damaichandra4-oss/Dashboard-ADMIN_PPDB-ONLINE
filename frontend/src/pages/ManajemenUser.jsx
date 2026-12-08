import React, { useState, useEffect } from 'react';
import { Users, UserPlus, ShieldCheck, Edit3, Trash2 } from 'lucide-react';
import StatCard from '../components/common/StatCard';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import { userService } from '../services/userService';
import { useAuth } from '../context/AuthContext';

const ROLE_LABELS = {
  super_admin: { label: 'Super Admin', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
  verifikator: { label: 'Verifikator', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  keuangan: { label: 'Keuangan', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
};

export default function ManajemenUser() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'verifikator' });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await userService.getAll();
      if (res.success && res.data) setUsers(res.data);
    } catch (err) {
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const openCreateModal = () => {
    setEditingUser(null);
    setForm({ name: '', email: '', password: '', role: 'verifikator' });
    setIsModalOpen(true);
  };

  const openEditModal = (u) => {
    setEditingUser(u);
    setForm({ name: u.name, email: u.email, password: '', role: u.role });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingUser) {
        await userService.update(editingUser.id, form);
      } else {
        await userService.create(form);
      }
      setIsModalOpen(false);
      fetchUsers();
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (u) => {
    if (!window.confirm(`Hapus akun ${u.name} (${u.email})?`)) return;
    try {
      await userService.delete(u.id);
      fetchUsers();
    } catch (err) {
      alert(err.message);
    }
  };

  const superAdminCount = users.filter(u => u.role === 'super_admin').length;
  const verifikatorCount = users.filter(u => u.role === 'verifikator').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Manajemen User</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Kelola akun admin, verifikator, dan petugas keuangan PPDB Online.
          </p>
        </div>
        <Button variant="primary" size="md" icon={UserPlus} onClick={openCreateModal}>
          Tambah User
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Total Akun" value={users.length} subtitle="Pengguna terdaftar" icon={Users} colorScheme="blue" />
        <StatCard title="Super Admin" value={superAdminCount} subtitle="Akses penuh sistem" icon={ShieldCheck} colorScheme="indigo" />
        <StatCard title="Verifikator" value={verifikatorCount} subtitle="Petugas pemberkasan & seleksi" icon={Users} colorScheme="emerald" />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 text-slate-500 font-semibold border-b border-slate-100">
              <tr>
                <th className="py-3 px-4">Pengguna</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={4} className="py-10 text-center text-slate-400">Memuat data pengguna...</td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan={4} className="py-10 text-center text-slate-400">Belum ada pengguna.</td></tr>
              ) : (
                users.map((u) => {
                  const roleInfo = ROLE_LABELS[u.role] || { label: u.role, cls: 'bg-slate-100 text-slate-700 border-slate-200' };
                  const isSelf = Number(u.id) === Number(currentUser?.id);
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=E0E5EC&color=005EA1`}
                            alt={u.name}
                            className="w-8 h-8 rounded-full object-cover ring-1 ring-slate-200 shrink-0"
                          />
                          <div>
                            <p className="font-semibold text-slate-900">{u.name}</p>
                            {isSelf && <span className="text-[10px] text-blue-600 font-semibold">Akun Aktif</span>}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-600">{u.email}</td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${roleInfo.cls}`}>
                          {roleInfo.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openEditModal(u)}
                            title="Edit User"
                            className="p-1.5 rounded-lg border border-slate-200 hover:border-blue-300 text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          {!isSelf && (
                            <button
                              onClick={() => handleDelete(u)}
                              title="Hapus User"
                              className="p-1.5 rounded-lg border border-slate-200 hover:border-rose-300 text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingUser ? 'Edit Akun Pengguna' : 'Tambah Akun Pengguna'}
        subtitle="Atur identitas, email, role, dan kata sandi"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Nama Lengkap *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Email *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Role Akses *</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="super_admin">Super Admin</option>
              <option value="verifikator">Verifikator</option>
              <option value="keuangan">Keuangan</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Kata Sandi {editingUser ? '(kosongkan jika tidak diubah)' : '*'}
            </label>
            <input
              type="password"
              required={!editingUser}
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Minimal 6 karakter"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Batal</Button>
            <Button type="submit" variant="primary" loading={submitting}>
              {editingUser ? 'Simpan Perubahan' : 'Tambah Akun'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
