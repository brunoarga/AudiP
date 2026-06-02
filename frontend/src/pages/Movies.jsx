import { useState, useEffect } from 'react';
import { getMovies, deleteMovie } from '../api/api';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { motion } from 'framer-motion';

const MEDIA_ICONS = {
  MOVIE: '🎬', SERIES: '📺', DOCUMENTARY: '📽️', CONCERT: '🎵', LIVE: '🔴', EVENT: '🎭',
};

export default function Movies() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const search = searchParams.get('search') || '';
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const fetchMovies = async () => {
    setLoading(true);
    try {
      const res = search ? await getMovies(search) : await getMovies();
      setMovies(res.data);
    } catch {
      toast('Error al cargar eventos', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMovies(); }, [search]);

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar este evento?')) return;
    try {
      await deleteMovie(id);
      toast('Evento eliminado', 'success');
      fetchMovies();
    } catch {
      toast('Error al eliminar', 'error');
    }
  };

  if (loading) return <div className="min-h-screen bg-black flex items-center justify-center"><div className="w-8 h-8 border-2 border-white/5 border-t-cyan-400 rounded-full animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-black px-6 sm:px-12 py-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-xl font-bold text-white">
              {search ? <span>Resultados para "<em className="text-cyan-400">{search}</em>"</span> : 'Eventos'}
              <span className="text-white/20 font-normal text-sm ml-2">({movies.length})</span>
            </h2>
          </div>
          {isAdmin && (
            <Link to="/movies/new" className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg text-white text-sm font-semibold transition-all duration-300 hover:from-cyan-400 hover:to-blue-500 hover:shadow-[0_0_25px_rgba(0,212,255,0.2)]">
              + Nuevo Evento
            </Link>
          )}
        </div>

        {movies.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-white/20 text-lg">{search ? 'No se encontraron resultados' : 'No hay eventos todavía'}</p>
            <p className="text-white/10 text-sm mt-2">{search ? 'Probá con otro término de búsqueda' : 'El admin puede crear el primer evento'}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {movies.map((m, i) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04, duration: 0.4 }}
                className="group relative cursor-pointer"
                onClick={() => isAdmin && navigate(`/movies/edit/${m.id}`)}
              >
                <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-zinc-900 border border-white/5 group-hover:border-white/15 transition-all duration-300">
                  {m.posterUrl ? (
                    <img src={m.posterUrl} alt={m.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-4xl">{MEDIA_ICONS[m.mediaType] || '🎬'}</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                      <Link to={`/movies/booking/${m.id}`} className="px-4 py-2 bg-cyan-500/80 backdrop-blur-sm rounded-lg text-white text-xs font-semibold uppercase tracking-wider hover:bg-cyan-500 transition-all">
                        Asistir
                      </Link>
                      {isAdmin && (
                        <>
                          <button onClick={() => navigate(`/movies/edit/${m.id}`)} className="px-4 py-2 bg-white/20 backdrop-blur-sm rounded-lg text-white text-xs font-semibold uppercase tracking-wider hover:bg-white/30 transition-all">
                            Editar
                          </button>
                          <button onClick={() => handleDelete(m.id)} className="px-4 py-2 bg-red-500/80 backdrop-blur-sm rounded-lg text-white text-xs font-semibold uppercase tracking-wider hover:bg-red-500 transition-all">
                            Eliminar
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  {m.mediaType && (
                    <span className="absolute top-2 left-2 text-[9px] uppercase tracking-widest text-white/40 font-semibold px-1.5 py-0.5 bg-black/60 rounded">
                      {m.mediaType}
                    </span>
                  )}
                </div>
                <div className="mt-2.5 px-0.5">
                  <h3 className="text-sm font-medium text-white truncate group-hover:text-cyan-400 transition-colors">{m.title}</h3>
                  <div className="flex items-center gap-2 text-[11px] text-white/25 mt-0.5">
                    {m.genre && <span>{m.genre}</span>}
                    {m.durationMinutes && <span>· {m.durationMinutes} min</span>}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
