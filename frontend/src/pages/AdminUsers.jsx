import { useState, useEffect } from 'react';
import { getUsers, updateUserRole, toggleUserStatus } from '../api/api';
import { useToast } from '../context/ToastContext';
import { motion } from 'framer-motion';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await getUsers();
      setUsers(res.data);
    } catch {
      toast('Error al cargar usuarios', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleToggleRole = async (user) => {
    const newRoles = user.roles.includes('ADMIN')
      ? user.roles.filter(r => r !== 'ADMIN')
      : [...user.roles, 'ADMIN'];
    try {
      await updateUserRole(user.id, newRoles);
      toast(`Rol actualizado para ${user.username}`, 'success');
      fetchUsers();
    } catch {
      toast('Error al actualizar rol', 'error');
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      await toggleUserStatus(id);
      toast('Estado actualizado', 'success');
      fetchUsers();
    } catch {
      toast('Error al cambiar estado', 'error');
    }
  };

  if (loading) return <div className="min-h-screen bg-black flex items-center justify-center"><div className="w-8 h-8 border-2 border-white/5 border-t-cyan-400 rounded-full animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-black px-6 sm:px-12 py-8">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-xl font-bold text-white mb-1">Usuarios</h2>
        <p className="text-sm text-white/30 mb-8">{users.length} usuarios registrados</p>

        <div className="space-y-2">
          {users.map((u, i) => (
            <motion.div
              key={u.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="flex items-center gap-4 bg-zinc-900/50 border border-white/5 rounded-xl px-5 py-4"
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
                {u.username[0].toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium truncate">{u.username}</p>
                <p className="text-white/20 text-xs truncate">{u.email}</p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className={`px-2 py-0.5 rounded-full font-medium ${u.roles.includes('ADMIN') ? 'text-cyan-400 bg-cyan-500/10 border border-cyan-500/20' : 'text-white/30 bg-white/5 border border-white/5'}`}>
                  {u.roles.includes('ADMIN') ? 'Admin' : 'User'}
                </span>
                <span className={`w-2 h-2 rounded-full ${u.active ? 'bg-green-500' : 'bg-red-500'}`} />
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleToggleRole(u)} className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold uppercase tracking-wider transition-all ${u.roles.includes('ADMIN') ? 'bg-white/5 text-white/40 hover:bg-white/10' : 'bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20'}`}>
                  {u.roles.includes('ADMIN') ? 'Quitar Admin' : 'Hacer Admin'}
                </button>
                <button onClick={() => handleToggleStatus(u.id)} className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold uppercase tracking-wider transition-all ${u.active ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20' : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'}`}>
                  {u.active ? 'Suspender' : 'Activar'}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
