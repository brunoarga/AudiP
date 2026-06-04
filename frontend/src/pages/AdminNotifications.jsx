import { useState, useEffect, useCallback } from 'react';
import { createNotification, getUsers, getAllNotifications, deleteNotification } from '../api/api';
import { useToast } from '../context/ToastContext';
import { motion } from 'framer-motion';

export default function AdminNotifications() {
  const toast = useToast();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [targetType, setTargetType] = useState('all');
  const [targetUsername, setTargetUsername] = useState('');
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loadingList, setLoadingList] = useState(true);

  const loadNotifications = useCallback(async () => {
    setLoadingList(true);
    try {
      const res = await getAllNotifications();
      setNotifications(res.data);
    } catch {
      toast('Error al cargar notificaciones', 'error');
    } finally {
      setLoadingList(false);
    }
  }, [toast]);

  useEffect(() => { loadNotifications(); }, [loadNotifications]);

  const loadUsers = async () => {
    if (users.length > 0) return;
    setUsersLoading(true);
    try {
      const res = await getUsers();
      setUsers(res.data);
    } catch {
      toast('Error al cargar usuarios', 'error');
    } finally {
      setUsersLoading(false);
    }
  };

  const handleTargetChange = (type) => {
    setTargetType(type);
    if (type === 'user' && users.length === 0) {
      loadUsers();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast('El título es obligatorio', 'error');
      return;
    }
    setSending(true);
    try {
      const data = { title: title.trim(), message: message.trim() };
      if (targetType === 'user' && targetUsername) {
        data.targetUsername = targetUsername;
      }
      await createNotification(data);
      toast('Notificación enviada con éxito', 'success');
      setTitle('');
      setMessage('');
      setTargetUsername('');
      loadNotifications();
    } catch {
      toast('Error al enviar la notificación', 'error');
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`¿Eliminar notificación "${title}"?`)) return;
    try {
      await deleteNotification(id);
      toast('Notificación eliminada', 'success');
      loadNotifications();
    } catch {
      toast('Error al eliminar', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-[#0e0e1a] p-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto"
      >
        <h1 className="text-3xl font-bold text-white mb-2">Notificaciones</h1>
        <p className="text-gray-400 mb-6">Crear y administrar notificaciones</p>

        <form onSubmit={handleSubmit} className="bg-[#1e1e2e] border border-[#2a2a3e] rounded-xl p-6 space-y-5 mb-8">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Título</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Ej: Nueva función agregada"
              className="w-full bg-[#0e0e1a] border border-[#2a2a3e] rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Mensaje</label>
            <textarea
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder="Descripción opcional de la notificación..."
              rows={4}
              className="w-full bg-[#0e0e1a] border border-[#2a2a3e] rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Destinatarios</label>
            <div className="flex gap-3 mb-3">
              <button
                type="button"
                onClick={() => handleTargetChange('all')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  targetType === 'all'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#0e0e1a] text-gray-400 hover:text-white border border-[#2a2a3e]'
                }`}
              >
                Todos los usuarios
              </button>
              <button
                type="button"
                onClick={() => handleTargetChange('user')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  targetType === 'user'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#0e0e1a] text-gray-400 hover:text-white border border-[#2a2a3e]'
                }`}
              >
                Usuario específico
              </button>
            </div>
            {targetType === 'user' && (
              <div className="relative">
                <select
                  value={targetUsername}
                  onChange={e => setTargetUsername(e.target.value)}
                  className="w-full bg-[#0e0e1a] border border-[#2a2a3e] rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="">Seleccionar usuario</option>
                  {usersLoading ? (
                    <option disabled>Cargando...</option>
                  ) : (
                    users
                      .filter(u => u.username !== 'admin')
                      .map(u => (
                        <option key={u.id} value={u.username}>
                          {u.username} ({u.email})
                        </option>
                      ))
                  )}
                </select>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={sending || (targetType === 'user' && !targetUsername)}
            className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold py-2.5 rounded-lg transition-colors"
          >
            {sending ? 'Enviando...' : 'Enviar notificación'}
          </button>
        </form>

        <h2 className="text-xl font-semibold text-white mb-4">Notificaciones enviadas</h2>
        {loadingList ? (
          <div className="flex justify-center py-10">
            <div className="w-6 h-6 border-2 border-white/5 border-t-emerald-400 rounded-full animate-spin" />
          </div>
        ) : notifications.length === 0 ? (
          <p className="text-gray-500 text-center py-10">No hay notificaciones</p>
        ) : (
          <div className="space-y-2">
            {notifications.map((n) => (
              <motion.div
                key={n.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-[#1e1e2e] border border-[#2a2a3e] rounded-xl px-5 py-4 flex items-start gap-4"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium text-sm">{n.title}</p>
                  {n.message && <p className="text-gray-400 text-xs mt-0.5">{n.message}</p>}
                  <div className="flex gap-3 mt-1.5 text-[10px] text-gray-500">
                    <span>{n.createdAt ? new Date(n.createdAt).toLocaleString() : ''}</span>
                    <span className={n.targetUsername ? 'text-cyan-400' : 'text-emerald-400'}>
                      {n.targetUsername ? `Para: ${n.targetUsername}` : 'Global'}
                    </span>
                    <span>{n.readBy?.length || 0} leída(s)</span>
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(n.id, n.title)}
                  className="text-red-400 hover:text-red-300 transition-colors text-lg leading-none shrink-0 mt-0.5"
                  title="Eliminar notificación"
                >
                  &times;
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
