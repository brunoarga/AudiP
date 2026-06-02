import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { createMovie, getMovie, updateMovie, uploadFile } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { motion } from 'framer-motion';

const MEDIA_TYPES = [
  { value: 'MOVIE', label: 'Película' },
  { value: 'SERIES', label: 'Serie' },
  { value: 'DOCUMENTARY', label: 'Documental' },
  { value: 'CONCERT', label: 'Concierto' },
  { value: 'LIVE', label: 'Evento en vivo' },
  { value: 'EVENT', label: 'Evento cultural' },
];

const GENRE_OPTIONS = [
  'Teatro', 'Cine', 'Concierto', 'Documental', 'Comedia', 'Drama', 'Infantil', 'Folklore', 'Jazz', 'Ópera', 'Otro'
];

export default function MovieForm() {
  const [searchParams] = useSearchParams();
  const dateParam = searchParams.get('date');
  const [form, setForm] = useState({ title: '', genre: '', durationMinutes: '', description: '', director: '', rating: '', price: '', posterUrl: '', videoUrl: '', mediaType: 'MOVIE', releaseDate: dateParam || '' });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);
  const [preview, setPreview] = useState(null);
  const navigate = useNavigate();
  const { id } = useParams();
  const editing = Boolean(id);
  const { isAdmin } = useAuth();
  const toast = useToast();

  useEffect(() => {
    if (!isAdmin) {
      navigate('/movies');
      return;
    }
    if (id) {
      getMovie(id).then((res) => {
        const m = res.data;
        setForm({
          title: m.title || '',
          genre: m.genre || '',
          durationMinutes: m.durationMinutes || '',
          description: m.description || '',
          director: m.director || '',
          rating: m.rating || '',
          price: m.price || '',
          posterUrl: m.posterUrl || '',
          videoUrl: m.videoUrl || '',
          mediaType: m.mediaType || 'MOVIE',
          releaseDate: m.releaseDate || '',
        });
        if (m.posterUrl) setPreview(m.posterUrl);
      }).catch(() => navigate('/movies'));
    }
  }, [id, navigate, isAdmin]);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const res = await uploadFile(file);
      const url = res.data.url;
      setForm(prev => ({ ...prev, posterUrl: url }));
      setPreview(url);
      toast('Poster subido correctamente', 'success');
    } catch {
      toast('Error al subir el poster', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = { ...form, durationMinutes: Number(form.durationMinutes) || null, price: form.price ? Number(form.price) : null };
      if (editing) {
        await updateMovie(id, data);
        toast('Evento actualizado', 'success');
      } else {
        await createMovie(data);
        toast('Evento creado', 'success');
      }
      navigate('/movies');
    } catch {
      toast('Error al guardar el evento', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-black flex items-start justify-center px-4 pt-24 pb-12 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(0,212,255,0.05),transparent_60%),radial-gradient(ellipse_at_bottom,rgba(123,47,247,0.03),transparent_60%)]" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-2xl"
      >
        <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500/15 via-purple-500/15 to-cyan-500/15 rounded-2xl blur-2xl" />

        <div className="relative bg-zinc-950/90 backdrop-blur-xl border border-white/5 rounded-2xl p-8 sm:p-10">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-xl font-bold text-white">{editing ? 'Editar Evento' : 'Nuevo Evento'}</h2>
              <p className="text-sm text-white/30 mt-0.5">{editing ? 'Modificá los datos del evento' : 'Creá un nuevo evento en la plataforma'}</p>
            </div>
            <span className="text-[10px] uppercase tracking-widest text-cyan-400/60 font-semibold px-2.5 py-1 border border-cyan-500/20 rounded-full bg-cyan-500/5">Admin</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2 space-y-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-widest text-white/30 mb-1.5">Título *</label>
                  <input className="w-full px-4 py-3 bg-black/60 border border-white/10 rounded-xl text-white text-sm outline-none transition-all duration-300 placeholder:text-white/15 focus:border-cyan-500/40 focus:shadow-[0_0_0_3px_rgba(0,212,255,0.04)]" placeholder="Nombre del evento" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-widest text-white/30 mb-1.5">Tipo de contenido</label>
                  <select className="w-full px-4 py-3 bg-black/60 border border-white/10 rounded-xl text-white text-sm outline-none transition-all duration-300 focus:border-cyan-500/40 focus:shadow-[0_0_0_3px_rgba(0,212,255,0.04)] appearance-none" value={form.mediaType} onChange={(e) => setForm({ ...form, mediaType: e.target.value })}>
                    {MEDIA_TYPES.map(t => <option key={t.value} value={t.value} className="bg-zinc-900">{t.label}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-widest text-white/30 mb-1.5">Poster</label>
                <div className="relative">
                  {preview ? (
                    <div className="relative aspect-[2/3] rounded-xl overflow-hidden border border-white/10 group">
                      <img src={preview} alt="Poster" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button type="button" onClick={() => fileRef.current?.click()} className="px-3 py-1.5 bg-white/20 rounded-lg text-white text-xs backdrop-blur-sm">Cambiar</button>
                      </div>
                    </div>
                  ) : (
                    <button type="button" onClick={() => fileRef.current?.click()} className="w-full aspect-[2/3] rounded-xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-2 text-white/20 hover:text-white/40 hover:border-white/20 transition-all">
                      <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                      <span className="text-[10px] uppercase tracking-wider">{uploading ? 'Subiendo...' : 'Subir poster'}</span>
                    </button>
                  )}
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] uppercase tracking-widest text-white/30 mb-1.5">Género</label>
                <select className="w-full px-4 py-3 bg-black/60 border border-white/10 rounded-xl text-white text-sm outline-none transition-all duration-300 focus:border-cyan-500/40 focus:shadow-[0_0_0_3px_rgba(0,212,255,0.04)] appearance-none" value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })}>
                  <option value="" className="bg-zinc-900">Seleccionar género</option>
                  {GENRE_OPTIONS.map(g => <option key={g} value={g} className="bg-zinc-900">{g}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-widest text-white/30 mb-1.5">Duración (minutos)</label>
                <input className="w-full px-4 py-3 bg-black/60 border border-white/10 rounded-xl text-white text-sm outline-none transition-all duration-300 placeholder:text-white/15 focus:border-cyan-500/40 focus:shadow-[0_0_0_3px_rgba(0,212,255,0.04)]" type="number" placeholder="120" value={form.durationMinutes} onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })} />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-widest text-white/30 mb-1.5">Fecha del evento</label>
                <input className="w-full px-4 py-3 bg-black/60 border border-white/10 rounded-xl text-white text-sm outline-none transition-all duration-300 focus:border-cyan-500/40 focus:shadow-[0_0_0_3px_rgba(0,212,255,0.04)]" type="date" value={form.releaseDate} onChange={(e) => setForm({ ...form, releaseDate: e.target.value })} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] uppercase tracking-widest text-white/30 mb-1.5">Director</label>
                <input className="w-full px-4 py-3 bg-black/60 border border-white/10 rounded-xl text-white text-sm outline-none transition-all duration-300 placeholder:text-white/15 focus:border-cyan-500/40 focus:shadow-[0_0_0_3px_rgba(0,212,255,0.04)]" placeholder="Nombre del director" value={form.director} onChange={(e) => setForm({ ...form, director: e.target.value })} />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-widest text-white/30 mb-1.5">Clasificación</label>
                <input className="w-full px-4 py-3 bg-black/60 border border-white/10 rounded-xl text-white text-sm outline-none transition-all duration-300 placeholder:text-white/15 focus:border-cyan-500/40 focus:shadow-[0_0_0_3px_rgba(0,212,255,0.04)]" placeholder="ATP, +13, +16..." value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-widest text-white/30 mb-1.5">Precio ($)</label>
                <input className="w-full px-4 py-3 bg-black/60 border border-white/10 rounded-xl text-white text-sm outline-none transition-all duration-300 placeholder:text-white/15 focus:border-cyan-500/40 focus:shadow-[0_0_0_3px_rgba(0,212,255,0.04)]" type="number" step="0.01" placeholder="0.00" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-widest text-white/30 mb-1.5">URL del video (streaming)</label>
              <input className="w-full px-4 py-3 bg-black/60 border border-white/10 rounded-xl text-white text-sm outline-none transition-all duration-300 placeholder:text-white/15 focus:border-cyan-500/40 focus:shadow-[0_0_0_3px_rgba(0,212,255,0.04)]" placeholder="https://youtube.com/watch?v=... o link de streaming" value={form.videoUrl} onChange={(e) => setForm({ ...form, videoUrl: e.target.value })} />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-widest text-white/30 mb-1.5">Descripción</label>
              <textarea className="w-full px-4 py-3 bg-black/60 border border-white/10 rounded-xl text-white text-sm outline-none transition-all duration-300 placeholder:text-white/15 focus:border-cyan-500/40 focus:shadow-[0_0_0_3px_rgba(0,212,255,0.04)] resize-none" placeholder="Sinopsis del evento..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => navigate('/movies')} className="flex-1 py-3 bg-transparent border border-white/10 rounded-xl text-white/40 text-sm font-medium transition-all duration-300 hover:text-white hover:border-white/20 active:scale-[0.98]">
                Cancelar
              </button>
              <button type="submit" disabled={loading || uploading} className="flex-[2] py-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl text-white text-sm font-semibold tracking-wide transition-all duration-300 hover:from-cyan-400 hover:to-blue-500 hover:shadow-[0_0_30px_rgba(0,212,255,0.2)] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed overflow-hidden">
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                    Guardando...
                  </span>
                ) : editing ? 'Actualizar Evento' : 'Crear Evento'}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
