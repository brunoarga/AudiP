import { useState, useEffect } from 'react';
import { getRooms, createRoom, updateRoom, deleteRoom } from '../api/api';
import { useToast } from '../context/ToastContext';
import { motion } from 'framer-motion';

export default function AdminRooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', capacity: '', description: '' });
  const toast = useToast();

  const fetch = async () => {
    try {
      const res = await getRooms();
      setRooms(res.data);
    } catch {
      toast('Error al cargar salas', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, []);

  const openNew = () => {
    setEditing(null);
    setForm({ name: '', capacity: '', description: '' });
    setShowForm(true);
  };

  const openEdit = (r) => {
    setEditing(r.id);
    setForm({ name: r.name, capacity: String(r.capacity), description: r.description || '' });
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const data = { name: form.name, capacity: parseInt(form.capacity) || 0, description: form.description };
    try {
      if (editing) {
        const res = await updateRoom(editing, data);
        setRooms(prev => prev.map(r => r.id === editing ? res.data : r));
        toast('Sala actualizada', 'success');
      } else {
        const res = await createRoom(data);
        setRooms(prev => [...prev, res.data]);
        toast('Sala creada', 'success');
      }
      setShowForm(false);
      setEditing(null);
    } catch (err) {
      const msg = err.response?.data || err.message || 'Error al guardar';
      toast(msg, 'error');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`¿Eliminar sala "${name}"?`)) return;
    try {
      await deleteRoom(id);
      setRooms(prev => prev.filter(r => r.id !== id));
      toast('Sala eliminada', 'success');
    } catch {
      toast('Error al eliminar', 'error');
    }
  };

  if (loading) return <div className="min-h-screen bg-black flex items-center justify-center"><div className="w-8 h-8 border-2 border-white/5 border-t-cyan-400 rounded-full animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-black px-6 sm:px-12 py-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-xl font-bold text-white">Salas</h2>
          <button onClick={openNew} className="px-4 py-2 bg-cyan-500/10 text-cyan-400 rounded-lg text-sm font-semibold hover:bg-cyan-500/20 transition-all">
            + Nueva
          </button>
        </div>
        <p className="text-sm text-white/30 mb-8">{rooms.length} salas registradas</p>

        {showForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            onSubmit={handleSave}
            className="bg-zinc-900/50 border border-white/5 rounded-xl p-5 mb-6 space-y-4"
          >
            <div className="flex gap-4">
              <div className="flex-1">
                <input
                  className="w-full px-4 py-3 bg-black/60 border border-white/10 rounded-xl text-white text-sm outline-none transition-all placeholder:text-white/20 focus:border-cyan-500/40"
                  placeholder="Nombre de la sala"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="w-32">
                <input
                  className="w-full px-4 py-3 bg-black/60 border border-white/10 rounded-xl text-white text-sm outline-none transition-all placeholder:text-white/20 focus:border-cyan-500/40"
                  type="number"
                  min="0"
                  placeholder="Capacidad"
                  value={form.capacity}
                  onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                />
              </div>
            </div>
            <div>
              <textarea
                className="w-full px-4 py-3 bg-black/60 border border-white/10 rounded-xl text-white text-sm outline-none transition-all placeholder:text-white/20 focus:border-cyan-500/40 resize-none"
                placeholder="Descripción (opcional)"
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="px-5 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg text-white text-sm font-semibold hover:shadow-[0_0_20px_rgba(0,212,255,0.2)] transition-all">
                {editing ? 'Guardar cambios' : 'Crear sala'}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditing(null); }} className="px-5 py-2 border border-white/10 rounded-lg text-white/40 text-sm hover:text-white transition-all">
                Cancelar
              </button>
            </div>
          </motion.form>
        )}

        <div className="space-y-2">
          {rooms.map((r, i) => (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="flex items-center gap-4 bg-zinc-900/50 border border-white/5 rounded-xl px-5 py-4"
            >
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
                {r.name[0].toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium">{r.name}</p>
                <div className="flex items-center gap-3 mt-0.5">
                  <span className="text-white/20 text-xs flex items-center gap-1">
                    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                    {r.capacity} personas
                  </span>
                  {r.description && <span className="text-white/15 text-xs truncate">{r.description}</span>}
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => openEdit(r)} className="px-3 py-1.5 rounded-lg text-[11px] font-semibold uppercase tracking-wider bg-white/5 text-white/40 hover:bg-white/10 transition-all">
                  Editar
                </button>
                <button onClick={() => handleDelete(r.id, r.name)} className="px-3 py-1.5 rounded-lg text-[11px] font-semibold uppercase tracking-wider bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all">
                  Eliminar
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
