import bcrypt from 'bcryptjs';
import { userModel } from '../models/userModel.js';

const ALLOWED_ROLES = ['super_admin', 'verifikator', 'keuangan'];

export const userController = {
  async getAll(req, res, next) {
    try {
      const users = await userModel.getAll();
      return res.status(200).json({ success: true, data: users });
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const { name, email, password, role } = req.body;
      if (!name || !email || !password) {
        return res.status(400).json({ success: false, message: 'Nama, email, dan kata sandi wajib diisi.' });
      }
      if (password.length < 6) {
        return res.status(400).json({ success: false, message: 'Kata sandi minimal 6 karakter.' });
      }
      const normalizedRole = ALLOWED_ROLES.includes(role) ? role : 'verifikator';

      const existing = await userModel.findByEmail(email);
      if (existing) {
        return res.status(409).json({ success: false, message: 'Email sudah terdaftar.' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const created = await userModel.create({
        name,
        email,
        password: hashedPassword,
        role: normalizedRole
      });

      return res.status(201).json({
        success: true,
        message: 'User berhasil ditambahkan.',
        data: created
      });
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const { id } = req.params;
      const { name, email, role, password } = req.body;

      if (role !== undefined && !ALLOWED_ROLES.includes(role)) {
        return res.status(400).json({ success: false, message: 'Role tidak valid.' });
      }

      let hashedPassword;
      if (password && password.trim().length > 0) {
        if (password.length < 6) {
          return res.status(400).json({ success: false, message: 'Kata sandi baru minimal 6 karakter.' });
        }
        hashedPassword = await bcrypt.hash(password, 10);
      }

      const updated = await userModel.update(id, {
        name,
        email,
        role,
        ...(hashedPassword ? { password: hashedPassword } : {})
      });

      if (!updated) {
        return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
      }

      return res.status(200).json({
        success: true,
        message: 'Data user berhasil diperbarui.',
        data: updated
      });
    } catch (err) {
      next(err);
    }
  },

  async delete(req, res, next) {
    try {
      const { id } = req.params;
      if (Number(id) === Number(req.user?.id)) {
        return res.status(400).json({ success: false, message: 'Tidak dapat menghapus akun yang sedang aktif digunakan.' });
      }
      const deleted = await userModel.delete(id);
      if (!deleted) {
        return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
      }
      return res.status(200).json({ success: true, message: 'User berhasil dihapus.' });
    } catch (err) {
      next(err);
    }
  }
};
