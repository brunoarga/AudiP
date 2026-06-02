import { useState, useEffect } from 'react';
import { getShowtimes, createShowtime, updateShowtime, deleteShowtime, getMovies, getRooms } from '../api/api';
import { useToast } from '../context/ToastContext';
import { motion } from 'framer-motion';

export default function AdminShowtimes() {
  const [showtimes, setShowtimes] = useState([]);
  const [movies, setMovies] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    movieId: '',
    roomId: '',
    startTime: '',
    endTime: '',
    price: '',
  });
  const toast = useToast();

  const fetchData = async () => {
    try {
      const [sRes, mRes, rRes] = await Promise.all([
        getShowtimes(),
        getMovies(),
        getRooms(),
      ]);
      setShowtimes(sRes.data);
      setMovies(mRes.data);
      setRooms(rRes.data);
    } catch {
      toast('Error al cargar datos', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const openNew = () => {
    setEditing(null);
    setForm({ movieId: '', roomId: '', startTime: '', endTime: '', price: '' });
    setShowForm(true);
  };

  const openEdit = (s) => {
    setEditing(s.id);
    setForm({
      movieId: String(s.movieId),
      roomId: String(s.roomId),
      startTime: s.startTime ? s.startTime.substring(0, 16) : '',
      endTime: s.endTime ? s.endTime.substring(0, 16) : '',
      price: String(s.price || ''),
    });
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const data = {
      movieId: parseInt(form.movieId),
      roomId: parseInt(form.roomId),
      startTime: form.startTime ? form.startTime + ':00' : null,
      endTime: form.endTime ? form.endTime + ':00' : null,
      price: form.price ? parseFloat(form.price) : null,
    };
    try {
      if (editing) {
        const res = await updateShowtime(editing, data);
        setShowtimes(prev => prev.map(s => s.id === editing ? res.data : s));
        toast('Función actualizada', 'success');
      } else {
        const res = await createShowtime(data);
        setShowtimes(prev => [...prev, res.data]);
        toast('Función creada', 'success');
      }
      setShowForm(false);
      setEditing(null);
    } catch (err) {
      const data = err.response?.data;
      const msg = typeof data === 'object' ? data.error || JSON.stringify(data) : (data || err.message || 'Error al guardar');
      console.error('Error guardando función:', err.response?.status, data);
      toast(msg, 'error');
    }
  };

  const handleDelete = async (id, label) => {
    if (!window.confirm(`¿Eliminar función "${label}"?`)) return;
    try {
      await deleteShowtime(id);
      setShowtimes(prev => prev.filter(s => s.id !== id));
      toast('Función eliminada', 'success');
    } catch {
      toast('Error al eliminar', 'error');
    }
  };

  const getMovieName = (id) => movies.find(m => m.id === id)?.title || '—';
  const getRoomName = (id) => rooms.find(r => r.id === id)?.name || '—';

  const formatDate = (dt) => {
    if (!dt) return '—';
    return new Date(dt).toLocaleString('es-AR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  if (loading) return <div className="min-h-screen bg-black flex items-center justify-center"><div className="w-8 h-8 border-2 border-white/5 border-t-cyan-400 rounded-full animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-black px-6 sm:px-12 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-xl font-bold text-white">Funciones</h2>
          <button onClick={openNew} className="px-4 py-2 bg-cyan-500/10 text-cyan-400 rounded-lg text-sm font-semibold hover:bg-cyan-500/20 transition-all">
            + Nueva
          </button>
        </div>
        <p className="text-sm text-white/30 mb-8">{showtimes.length} funciones programadas</p>

        {showForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            onSubmit={handleSave}
            className="bg-zinc-900/50 border border-white/5 rounded-xl p-5 mb-6 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-white/30 mb-1.5">Película</label>
                <select
                  className="w-full px-4 py-3 bg-black/60 border border-white/10 rounded-xl text-white text-sm outline-none transition-all focus:border-cyan-500/40"
                  value={form.movieId}
                  onChange={(e) => setForm({ ...form, movieId: e.target.value })}
                  required
                >
                  <option value="">Seleccionar película</option>
                  {movies.map(m => (
                    <option key={m.id} value={m.id}>{m.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-white/30 mb-1.5">Sala</label>
                <select
                  className="w-full px-4 py-3 bg-black/60 border border-white/10 rounded-xl text-white text-sm outline-none transition-all focus:border-cyan-500/40"
                  value={form.roomId}
                  onChange={(e) => setForm({ ...form, roomId: e.target.value })}
                  required
                >
                  <option value="">Seleccionar sala</option>
                  {rooms.map(r => (
                    <option key={r.id} value={r.id}>{r.name} ({r.capacity} pers.)</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-white/30 mb-1.5">Inicio</label>
                <input
                  type="datetime-local"
                  className="w-full px-4 py-3 bg-black/60 border border-white/10 rounded-xl text-white text-sm outline-none transition-all focus:border-cyan-500/40 [color-scheme:dark]"
                  value={form.startTime}
                  onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-white/30 mb-1.5">Fin</label>
                <input
                  type="datetime-local"
                  className="w-full px-4 py-3 bg-black/60 border border-white/10 rounded-xl text-white text-sm outline-none transition-all focus:border-cyan-500/40 [color-scheme:dark]"
                  value={form.endTime}
                  onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="w-full sm:w-48">
              <label className="block text-[10px] uppercase tracking-wider text-white/30 mb-1.5">Precio ($)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="w-full px-4 py-3 bg-black/60 border border-white/10 rounded-xl text-white text-sm outline-none transition-all placeholder:text-white/20 focus:border-cyan-500/40"
                placeholder="0.00"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="px-5 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg text-white text-sm font-semibold hover:shadow-[0_0_20px_rgba(0,212,255,0.2)] transition-all">
                {editing ? 'Guardar cambios' : 'Crear función'}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditing(null); }} className="px-5 py-2 border border-white/10 rounded-lg text-white/40 text-sm hover:text-white transition-all">
                Cancelar
              </button>
            </div>
          </motion.form>
        )}

        <div className="space-y-2">
          {showtimes.map((s, i) => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="flex items-center gap-4 bg-zinc-900/50 border border-white/5 rounded-xl px-5 py-4"
            >
              {s.moviePosterUrl ? (
                <img src={s.moviePosterUrl} alt={s.movieTitle} className="w-9 h-12 rounded-lg object-cover shrink-0" />
              ) : (
                <div className="w-9 h-12 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
                  {s.movieTitle ? s.movieTitle[0].toUpperCase() : '?'}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium truncate">{s.movieTitle || '—'}</p>
                <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                  <span className="text-white/20 text-xs flex items-center gap-1">
                    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                    {formatDate(s.startTime)}
                  </span>
                  <span className="text-white/15 text-xs">{getRoomName(s.roomId)}</span>
                  {s.price != null && (
                    <span className="text-cyan-400/60 text-xs font-medium">${s.price.toFixed(2)}</span>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => openEdit(s)} className="px-3 py-1.5 rounded-lg text-[11px] font-semibold uppercase tracking-wider bg-white/5 text-white/40 hover:bg-white/10 transition-all">
                  Editar
                </button>
                <button onClick={() => handleDelete(s.id, s.movieTitle)} className="px-3 py-1.5 rounded-lg text-[11px] font-semibold uppercase tracking-wider bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all">
                  Eliminar
                </button>
              </div>
            </motion.div>
          ))}
          {showtimes.length === 0 && (
            <p className="text-center text-white/20 text-sm py-12">No hay funciones programadas</p>
          )}
        </div>
      </div>
    </div>
  );
}
