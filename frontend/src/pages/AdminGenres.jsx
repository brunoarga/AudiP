import { useState, useEffect } from 'react';
import { getGenres, createGenre, updateGenre, deleteGenre } from '../api/api';
import { useToast } from '../context/ToastContext';
import { motion } from 'framer-motion';

export default function AdminGenres() {
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const toast = useToast();

  const fetch = async () => {
    try {
      const res = await getGenres();
      setGenres(res.data);
    } catch {
      toast('Error al cargar géneros', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, []);

  const openNew = () => {
    setEditing(null);
    setForm({ name: '', description: '' });
    setShowForm(true);
  };

  const openEdit = (g) => {
    setEditing(g.id);
    setForm({ name: g.name, description: g.description || '' });
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        const res = await updateGenre(editing, form);
        setGenres(prev => prev.map(g => g.id === editing ? res.data : g));
        toast('Género actualizado', 'success');
      } else {
        const res = await createGenre(form);
        setGenres(prev => [...prev, res.data]);
        toast('Género creado', 'success');
      }
      setShowForm(false);
      setEditing(null);
    } catch (err) {
      const msg = err.response?.data || err.message || 'Error al guardar';
      toast(msg, 'error');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`¿Eliminar género "${name}"?`)) return;
    try {
      await deleteGenre(id);
      setGenres(prev => prev.filter(g => g.id !== id));
      toast('Género eliminado', 'success');
    } catch {
      toast('Error al eliminar', 'error');
    }
  };

  if (loading) return <div className="min-h-screen bg-black flex items-center justify-center"><div className="w-8 h-8 border-2 border-white/5 border-t-cyan-400 rounded-full animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-black px-6 sm:px-12 py-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-xl font-bold text-white">Géneros</h2>
          <button onClick={openNew} className="px-4 py-2 bg-cyan-500/10 text-cyan-400 rounded-lg text-sm font-semibold hover:bg-cyan-500/20 transition-all">
            + Nuevo
          </button>
        </div>
        <p className="text-sm text-white/30 mb-8">{genres.length} géneros registrados</p>

        {showForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            onSubmit={handleSave}
            className="bg-zinc-900/50 border border-white/5 rounded-xl p-5 mb-6 space-y-4"
          >
            <div>
              <input
                className="w-full px-4 py-3 bg-black/60 border border-white/10 rounded-xl text-white text-sm outline-none transition-all placeholder:text-white/20 focus:border-cyan-500/40"
                placeholder="Nombre del género"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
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
                {editing ? 'Guardar cambios' : 'Crear género'}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditing(null); }} className="px-5 py-2 border border-white/10 rounded-lg text-white/40 text-sm hover:text-white transition-all">
                Cancelar
              </button>
            </div>
          </motion.form>
        )}

        <div className="space-y-2">
          {genres.map((g, i) => (
            <motion.div
              key={g.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="flex items-center gap-4 bg-zinc-900/50 border border-white/5 rounded-xl px-5 py-4"
            >
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
                {g.name[0].toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium">{g.name}</p>
                {g.description && <p className="text-white/20 text-xs truncate mt-0.5">{g.description}</p>}
              </div>
              <div className="flex gap-2">
                <button onClick={() => openEdit(g)} className="px-3 py-1.5 rounded-lg text-[11px] font-semibold uppercase tracking-wider bg-white/5 text-white/40 hover:bg-white/10 transition-all">
                  Editar
                </button>
                <button onClick={() => handleDelete(g.id, g.name)} className="px-3 py-1.5 rounded-lg text-[11px] font-semibold uppercase tracking-wider bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all">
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
