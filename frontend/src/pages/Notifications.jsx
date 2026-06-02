import { useState, useEffect } from 'react';
import { getNotifications, markNotificationRead } from '../api/api';
import { motion } from 'framer-motion';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    try {
      const res = await getNotifications();
      setNotifications(res.data);
    } catch {} finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, []);

  const handleMarkRead = async (id) => {
    try {
      await markNotificationRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch {}
  };

  if (loading) return <div className="min-h-screen bg-black flex items-center justify-center"><div className="w-8 h-8 border-2 border-white/5 border-t-cyan-400 rounded-full animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-black px-6 sm:px-12 py-8">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-xl font-bold text-white mb-1">Notificaciones</h2>
        <p className="text-sm text-white/30 mb-8">{notifications.filter(n => !n.read).length} sin leer</p>

        {notifications.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-white/20 text-lg">Sin notificaciones</p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map((n, i) => (
              <motion.div
                key={n.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className={`flex items-start gap-4 bg-zinc-900/50 border rounded-xl px-5 py-4 cursor-pointer transition-all ${n.read ? 'border-white/5 opacity-60' : 'border-cyan-500/20 bg-cyan-500/5'}`}
                onClick={() => !n.read && handleMarkRead(n.id)}
              >
                <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${n.read ? 'bg-transparent' : 'bg-cyan-400'}`} />
                <div className="flex-1 min-w-0">
                  <p className={`text-sm ${n.read ? 'text-white/40' : 'text-white font-medium'}`}>{n.title}</p>
                  {n.message && <p className="text-xs text-white/30 mt-0.5">{n.message}</p>}
                  <p className="text-[10px] text-white/10 mt-1">{n.createdAt ? new Date(n.createdAt).toLocaleDateString() : ''}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
