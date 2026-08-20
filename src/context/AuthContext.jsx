import React, { createContext, useContext, useState, useEffect } from 'react';
import { SEED_USERS, SEED_ROLES, SEED_ROLE_PERMISSIONS } from '../data/seed';

const AuthContext = createContext();

const loadFromStorage = (key, fallback) => {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch { return fallback; }
};

const saveToStorage = (key, val) => {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
};

// Simple deterministic hash for demo — not cryptographic
const hashPassword = (password) => {
  let hash = 5381;
  for (let i = 0; i < password.length; i++) {
    hash = ((hash << 5) + hash) + password.charCodeAt(i);
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(16) + '_' + password.length.toString(16);
};

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => {
    const stored = loadFromStorage('elm_users', null);
    if (!stored) {
      const seeded = SEED_USERS.map(u => ({ ...u, password: hashPassword(u.password) }));
      saveToStorage('elm_users', seeded);
      return seeded;
    }
    return stored;
  });

  const [roles] = useState(SEED_ROLES);

  const [rolePermissions, setRolePermissions] = useState(() =>
    loadFromStorage('elm_role_permissions', SEED_ROLE_PERMISSIONS)
  );

  const [currentUser, setCurrentUser] = useState(() => {
    const sessionId = loadFromStorage('elm_session', null);
    if (!sessionId) return null;
    const stored = loadFromStorage('elm_users', []);
    return stored.find(u => u.id === sessionId) || null;
  });

  useEffect(() => { saveToStorage('elm_users', users); }, [users]);
  useEffect(() => { saveToStorage('elm_role_permissions', rolePermissions); }, [rolePermissions]);

  const login = (username, password) => {
    const hashed = hashPassword(password);
    const user = users.find(
      u => u.username.toLowerCase() === username.toLowerCase() &&
           u.password === hashed &&
           u.active
    );
    if (user) {
      const { password: _p, ...safeUser } = user;
      setCurrentUser(safeUser);
      saveToStorage('elm_session', user.id);
      return { ok: true };
    }
    // Check if user exists but is inactive
    const exists = users.find(u => u.username.toLowerCase() === username.toLowerCase());
    if (exists && !exists.active) return { ok: false, error: 'Account is disabled. Contact an administrator.' };
    return { ok: false, error: 'Invalid username or password.' };
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('elm_session');
  };

  const addUser = (u) => {
    const newUser = { ...u, id: `u${Date.now()}`, password: hashPassword(u.password) };
    setUsers(p => [...p, newUser]);
  };

  const updateUser = (id, upd) => {
    setUsers(p => p.map(u => {
      if (u.id !== id) return u;
      return { ...u, ...upd };
    }));
    if (currentUser?.id === id) {
      const { password: _p, ...safe } = upd;
      setCurrentUser(prev => ({ ...prev, ...safe }));
    }
  };

  const deleteUser = (id) => setUsers(p => p.filter(u => u.id !== id));

  const changePassword = (id, oldPwd, newPwd) => {
    const user = users.find(u => u.id === id);
    if (!user) return { ok: false, error: 'User not found.' };
    if (user.password !== hashPassword(oldPwd)) return { ok: false, error: 'Current password is incorrect.' };
    if (newPwd.length < 6) return { ok: false, error: 'New password must be at least 6 characters.' };
    updateUser(id, { password: hashPassword(newPwd) });
    return { ok: true };
  };

  const adminResetPassword = (id, newPwd) => {
    if (newPwd.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' };
    updateUser(id, { password: hashPassword(newPwd) });
    return { ok: true };
  };

  const updateRolePermissions = (role, perms) => {
    if (role === 'Admin') return; // Admin always has full access
    setRolePermissions(p => ({ ...p, [role]: perms }));
  };

  const canAccess = (path) => {
    if (!currentUser) return false;
    if (currentUser.role === 'Admin') return true;
    const perms = rolePermissions[currentUser.role] || {};
    // Normalize: strip trailing slash except for root
    const normalizedPath = path === '/' ? '/' : path.replace(/\/$/, '');
    // Check exact key match or prefix match for nested routes
    return Object.entries(perms).some(([permPath, allowed]) => {
      if (!allowed) return false;
      if (permPath === '/') return normalizedPath === '/';
      return normalizedPath === permPath || normalizedPath.startsWith(permPath + '/');
    });
  };

  const getUserById = (id) => users.find(u => u.id === id);

  return (
    <AuthContext.Provider value={{
      currentUser, users, roles, rolePermissions,
      login, logout,
      addUser, updateUser, deleteUser,
      changePassword, adminResetPassword,
      updateRolePermissions,
      canAccess, getUserById,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
