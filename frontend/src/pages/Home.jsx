import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, useScroll, useTransform } from 'framer-motion';
import { getMovies } from '../api/api';
import auditorioImg from '../assets/auditorio.jpg';

const GENRE_MAP = {
  teatro: { color: 'from-purple-600 to-purple-900', gradient: 'from-purple-500/20 to-purple-900/10', icono: '🎭' },
  cine: { color: 'from-sky-600 to-sky-900', gradient: 'from-sky-500/20 to-sky-900/10', icono: '🎬' },
  concierto: { color: 'from-amber-600 to-amber-900', gradient: 'from-amber-500/20 to-amber-900/10', icono: '🎵' },
  default: { color: 'from-zinc-600 to-zinc-900', gradient: 'from-zinc-500/20 to-zinc-900/10', icono: '🎭' },
};

function getGenreStyle(genre) {
  const key = (genre || '').toLowerCase();
  return GENRE_MAP[key] || GENRE_MAP.default;
}

function formatDate(dateStr) {
  if (!dateStr) return 'Próximamente';
  const d = new Date(dateStr);
  const dias = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  return `${dias[d.getDay()]} ${d.getDate()} ${meses[d.getMonth()]} · ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function Home() {
  const { token } = useAuth();
  const [query, setQuery] = useState('');
  const [eventos, setEventos] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.15], [1, 0.95]);

  useEffect(() => {
    getMovies()
      .then(res => setEventos(res.data || []))
      .catch(() => setEventos([]))
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(query.trim() ? `/movies?search=${encodeURIComponent(query.trim())}` : '/movies');
  };

  return (
    <div className="bg-black selection:bg-cyan-500/30 selection:text-white">

      {/* ── HERO ── */}
      <motion.section
        style={{ opacity: heroOpacity, scale: heroScale }}
        className="relative w-full min-h-screen flex items-center justify-center overflow-hidden will-change-transform"
      >
        <img className="absolute inset-0 w-full h-full object-cover object-[center_75%] scale-105" src={auditorioImg} alt="Auditorio Polivalente" />

        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/40 via-50% to-black z-[1]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,212,255,0.08),transparent_70%)] z-[1]" />

        <motion.div
          className="relative z-[2] text-center px-6 max-w-3xl w-full"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="inline-flex items-center gap-2 mb-6 px-4 py-1.5 border border-white/10 rounded-full bg-white/5 backdrop-blur-sm"
          >
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-[0.65rem] tracking-[3px] uppercase text-white/60 font-medium">Streaming Online — Ahora en vivo</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="text-7xl sm:text-8xl md:text-9xl font-black text-white uppercase leading-[0.85] mb-4"
          >
            <span className="bg-gradient-to-r from-cyan-400 via-white to-purple-400 bg-clip-text text-transparent">Cine</span>
            <br />
            <span className="tracking-[0.05em]">&</span>
            <span className="tracking-[0.05em] ml-4">Cultura</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="text-lg sm:text-xl text-white/50 tracking-wide font-light mb-10 max-w-xl mx-auto"
          >
            {token
              ? 'Explora los eventos del Auditorio Polivalente y accede a contenido exclusivo.'
              : 'Creá tu cuenta y accedé a todo el contenido del Auditorio Polivalente.'}
          </motion.p>

          {token ? (
            <motion.form
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.6 }}
              onSubmit={handleSearch}
              className="relative max-w-md mx-auto group"
            >
              <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-xl opacity-50 blur-xl group-focus-within:opacity-100 transition-opacity duration-500" />
              <div className="relative flex items-center bg-zinc-950 border border-white/10 rounded-xl p-1.5 group-focus-within:border-cyan-500/40 transition-all duration-300">
                <svg className="w-5 h-5 ml-3.5 text-white/30 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
                </svg>
                <input
                  className="flex-1 px-3 py-3.5 bg-transparent border-none text-white text-sm outline-none placeholder:text-white/15"
                  type="text"
                  placeholder="Buscar eventos..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <button className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 border-none rounded-lg text-white text-sm font-semibold cursor-pointer whitespace-nowrap transition-all duration-300 hover:from-cyan-400 hover:to-blue-500 hover:shadow-[0_0_30px_rgba(0,212,255,0.3)] active:scale-[0.97]" type="submit">
                  Explorar
                </button>
              </div>
            </motion.form>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.6 }}
              className="flex items-center justify-center gap-4"
            >
              <Link to="/register" className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl text-white font-bold text-sm tracking-wider uppercase transition-all duration-300 hover:from-cyan-400 hover:to-blue-500 hover:shadow-[0_0_30px_rgba(0,212,255,0.3)] active:scale-[0.97]">
                Registrarse
              </Link>
              <Link to="/login" className="px-8 py-4 border border-white/15 rounded-xl text-white/70 font-medium text-sm tracking-wider uppercase transition-all duration-300 hover:border-white/30 hover:text-white active:scale-[0.97]">
                Iniciar Sesión
              </Link>
            </motion.div>
          )}
        </motion.div>

        {token && (
          <motion.div
            className="absolute bottom-10 left-1/2 -translate-x-1/2 z-[2] flex flex-col items-center gap-2 text-white/40 text-[0.6rem] tracking-[3px] uppercase cursor-pointer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2, duration: 1 }}
            onClick={() => document.getElementById('tendencias')?.scrollIntoView({ behavior: 'smooth' })}
          >
            <span>Descubrir eventos</span>
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 13l5 5 5-5M7 6l5 5 5-5"/>
              </svg>
            </motion.div>
          </motion.div>
        )}
      </motion.section>

      {token && (
        <section className="relative py-24 pb-32" id="tendencias">
          <div className="absolute inset-0 bg-gradient-to-b from-black via-zinc-950 to-black pointer-events-none" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-cyan-500/5 rounded-full blur-[120px] pointer-events-none" />

          <div className="relative z-[1]">
            <motion.div
              className="px-6 sm:px-12 mb-8"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="inline-block text-[0.6rem] tracking-[4px] uppercase text-cyan-400 font-semibold mb-2 px-3 py-1 border border-cyan-500/20 rounded-full bg-cyan-500/5">
                Próximamente
              </span>
              <h2 className="text-4xl sm:text-5xl font-black text-white mt-3">
                Eventos <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">Destacados</span>
              </h2>
            </motion.div>

            {loading ? (
              <div className="flex justify-center py-20">
                <div className="w-8 h-8 border-2 border-white/5 border-t-cyan-400 rounded-full animate-spin" />
              </div>
            ) : eventos.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-white/20 text-lg">No hay eventos disponibles todavía.</p>
              </div>
            ) : (
              <div className="relative">
                <div className="flex gap-4 overflow-x-auto px-6 sm:px-12 pb-4 scrollbar-thin scrollbar-thumb-white/5 scrollbar-track-transparent snap-x snap-mandatory" style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.05) transparent' }}>
                  {eventos.map((ev, i) => {
                    const style = getGenreStyle(ev.genre);
                    return (
                      <motion.div
                        key={ev.id}
                        initial={{ opacity: 0, x: 40 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.06, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                        className="min-w-[280px] sm:min-w-[300px] w-[280px] sm:w-[300px] snap-start shrink-0"
                      >
                        <div className="group relative bg-zinc-900/50 backdrop-blur-sm border border-white/5 rounded-2xl overflow-hidden flex flex-col transition-all duration-500 hover:border-white/10 hover:bg-zinc-900/80 hover:shadow-[0_20px_60px_rgba(0,0,0,0.5)] hover:scale-[1.02]">
                          {ev.posterUrl ? (
                            <div className="relative w-full aspect-[2/3] overflow-hidden">
                              <img src={ev.posterUrl} alt={ev.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                              <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                              <div className={`absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-gradient-to-r ${style.color}`}>
                                <span className="text-sm">{style.icono}</span>
                                <span className="text-[0.6rem] tracking-[3px] uppercase text-white/90 font-semibold">{ev.genre || 'General'}</span>
                              </div>
                              <Link to={`/movies/booking/${ev.id}`} onClick={(e) => e.stopPropagation()} className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                <span className="px-5 py-2.5 bg-cyan-500/90 backdrop-blur-sm rounded-lg text-white text-xs font-semibold uppercase tracking-wider hover:bg-cyan-500 transition-all shadow-lg">
                                  Asistir
                                </span>
                              </Link>
                            </div>
                          ) : (
                            <div className={`relative flex items-center gap-2.5 px-5 py-4 bg-gradient-to-r ${style.color}`}>
                              <span className="text-xl">{style.icono}</span>
                              <span className="text-[0.65rem] tracking-[3px] uppercase text-white/90 font-semibold">{ev.genre || 'General'}</span>
                            </div>
                          )}

                          <div className="relative p-4 flex flex-col flex-1">
                            <div className="flex-1">
                              <h3 className="text-sm font-bold text-white mb-1.5 leading-snug group-hover:text-cyan-400 transition-colors duration-300 line-clamp-1">{ev.title}</h3>
                              <p className="text-[11px] text-white/30 mb-2 tracking-wide flex items-center gap-1.5">
                                <svg className="w-3 h-3 text-cyan-400/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                                {formatDate(ev.releaseDate)}
                              </p>
                              {ev.description && (
                                <p className="text-xs text-white/25 leading-relaxed line-clamp-2">{ev.description}</p>
                              )}
                              {ev.durationMinutes && (
                                <p className="text-[11px] text-white/15 mt-2">{ev.durationMinutes} min</p>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-black to-transparent pointer-events-none" />
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
