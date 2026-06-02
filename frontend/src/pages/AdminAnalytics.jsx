import { useState, useEffect } from 'react';
import { getAnalyticsOverview, getAnalyticsPopular } from '../api/api';
import { motion } from 'framer-motion';

export default function AdminAnalytics() {
  const [overview, setOverview] = useState(null);
  const [popular, setPopular] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getAnalyticsOverview(),
      getAnalyticsPopular(),
    ]).then(([o, p]) => {
      setOverview(o.data);
      setPopular(p.data);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="min-h-screen bg-black flex items-center justify-center"><div className="w-8 h-8 border-2 border-white/5 border-t-cyan-400 rounded-full animate-spin" /></div>;

  const cards = overview ? [
    { label: 'Usuarios', value: overview.totalUsers, color: 'from-cyan-500 to-blue-600' },
    { label: 'Eventos', value: overview.totalMovies, color: 'from-purple-500 to-pink-600' },
    { label: 'Vistas totales', value: overview.totalViews, color: 'from-amber-500 to-orange-600' },
    { label: 'Vistas hoy', value: overview.viewsToday, color: 'from-green-500 to-emerald-600' },
    { label: 'Activos (7 días)', value: overview.activeUsersLast7Days, color: 'from-rose-500 to-red-600' },
  ] : [];

  return (
    <div className="min-h-screen bg-black px-6 sm:px-12 py-8">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-xl font-bold text-white mb-1">Analíticas</h2>
        <p className="text-sm text-white/30 mb-8">Resumen de la plataforma</p>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-12">
          {cards.map((card, i) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className={`relative overflow-hidden rounded-xl p-5 bg-gradient-to-br ${card.color}`}
            >
              <p className="text-white/60 text-[11px] uppercase tracking-wider font-medium">{card.label}</p>
              <p className="text-3xl font-black text-white mt-1">{card.value}</p>
            </motion.div>
          ))}
        </div>

        <h3 className="text-lg font-bold text-white mb-4">Eventos más vistos</h3>
        <div className="space-y-2 mb-12">
          {popular.length === 0 ? (
            <p className="text-white/20 text-sm">Sin datos todavía</p>
          ) : popular.map((p, i) => (
            <div key={p.id} className="flex items-center gap-4 bg-zinc-900/50 border border-white/5 rounded-xl px-5 py-3">
              <span className="text-white/20 text-sm font-bold w-6">{i + 1}</span>
              <div className="flex-1">
                <p className="text-white text-sm font-medium">{p.title}</p>
              </div>
              <span className="text-white/40 text-sm">{p.views} vistas</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
