import { getPool, getIsMySQLConnected, fallbackStore } from '../config/database.js';

export const userModel = {
  async findByEmail(email) {
    if (getIsMySQLConnected()) {
      try {
        const pool = getPool();
        const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        return rows[0] || null;
      } catch (err) {
        console.warn('[userModel.findByEmail] MySQL error, fallback:', err.message);
      }
    }
    return fallbackStore.users.find(u => u.email === email) || null;
  },

  async findById(id) {
    if (getIsMySQLConnected()) {
      try {
        const pool = getPool();
        const [rows] = await pool.query('SELECT id, name, email, role, avatar, created_at FROM users WHERE id = ?', [id]);
        return rows[0] || null;
      } catch (err) {
        console.warn('[userModel.findById] MySQL error, fallback:', err.message);
      }
    }
    const user = fallbackStore.users.find(u => u.id === Number(id));
    if (!user) return null;
    const { password, ...safeUser } = user;
    return safeUser;
  },

  async findByIdWithPassword(id) {
    if (getIsMySQLConnected()) {
      try {
        const pool = getPool();
        const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
        return rows[0] || null;
      } catch (err) {
        console.warn('[userModel.findByIdWithPassword] MySQL error, fallback:', err.message);
      }
    }
    return fallbackStore.users.find(u => u.id === Number(id)) || null;
  },

  async updatePassword(id, hashedPassword) {
    if (getIsMySQLConnected()) {
      try {
        const pool = getPool();
        await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, id]);
      } catch (err) {
        console.warn('[userModel.updatePassword] MySQL error, fallback:', err.message);
      }
    }
    const user = fallbackStore.users.find(u => u.id === Number(id));
    if (user) {
      user.password = hashedPassword;
      return true;
    }
    return false;
  },

  async getAll() {
    if (getIsMySQLConnected()) {
      try {
        const pool = getPool();
        const [rows] = await pool.query(
          'SELECT id, name, email, role, avatar, created_at FROM users ORDER BY id ASC'
        );
        return rows;
      } catch (err) {
        console.warn('[userModel.getAll] MySQL error, fallback:', err.message);
      }
    }
    return fallbackStore.users.map(({ password, ...safe }) => safe);
  },

  async create({ name, email, password, role = 'verifikator', avatar = null }) {
    const defaultAvatar =
      avatar ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=E0E5EC&color=005EA1`;

    if (getIsMySQLConnected()) {
      try {
        const pool = getPool();
        const [res] = await pool.query(
          'INSERT INTO users (name, email, password, role, avatar) VALUES (?, ?, ?, ?, ?)',
          [name, email, password, role, defaultAvatar]
        );
        return await this.findById(res.insertId);
      } catch (err) {
        console.warn('[userModel.create] MySQL error:', err.message);
        throw err;
      }
    }

    const newId = fallbackStore.users.length > 0
      ? Math.max(...fallbackStore.users.map(u => u.id)) + 1
      : 1;
    const newUser = {
      id: newId,
      name,
      email,
      password,
      role,
      avatar: defaultAvatar,
      created_at: new Date().toISOString()
    };
    fallbackStore.users.push(newUser);
    const { password: _, ...safe } = newUser;
    return safe;
  },

  async update(id, { name, email, role, password }) {
    if (getIsMySQLConnected()) {
      try {
        const pool = getPool();
        const fields = [];
        const params = [];
        if (name !== undefined) { fields.push('name = ?'); params.push(name); }
        if (email !== undefined) { fields.push('email = ?'); params.push(email); }
        if (role !== undefined) { fields.push('role = ?'); params.push(role); }
        if (password !== undefined) { fields.push('password = ?'); params.push(password); }
        if (fields.length > 0) {
          params.push(id);
          await pool.query(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, params);
        }
        return await this.findById(id);
      } catch (err) {
        console.warn('[userModel.update] MySQL error:', err.message);
        throw err;
      }
    }

    const user = fallbackStore.users.find(u => u.id === Number(id));
    if (!user) return null;
    if (name !== undefined) user.name = name;
    if (email !== undefined) user.email = email;
    if (role !== undefined) user.role = role;
    if (password !== undefined) user.password = password;
    const { password: _, ...safe } = user;
    return safe;
  },

  async delete(id) {
    if (getIsMySQLConnected()) {
      try {
        const pool = getPool();
        const [res] = await pool.query('DELETE FROM users WHERE id = ?', [id]);
        return res.affectedRows > 0;
      } catch (err) {
        console.warn('[userModel.delete] MySQL error:', err.message);
        throw err;
      }
    }
    const idx = fallbackStore.users.findIndex(u => u.id === Number(id));
    if (idx === -1) return false;
    fallbackStore.users.splice(idx, 1);
    return true;
  }
};
