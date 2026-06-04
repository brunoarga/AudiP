import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { getUnreadCount } from '../api/api';

const LANGUAGES = [
  { code: 'es', label: 'Español',  flag: '🇦🇷' },
  { code: 'en', label: 'English',  flag: '🇬🇧' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
];

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [lang, setLang] = useState('es');
  const [langOpen, setLangOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [adminMenuOpen, setAdminMenuOpen] = useState(false);
  const btnRef = useRef(null);
  const userBtnRef = useRef(null);
  const adminBtnRef = useRef(null);
  const searchRef = useRef(null);
  const langDropRef = useRef(null);
  const userDropRef = useRef(null);
  const adminDropRef = useRef(null);

  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (user) {
      getUnreadCount().then(res => setUnread(res.data.count)).catch(() => {});
      const interval = setInterval(() => {
        getUnreadCount().then(res => setUnread(res.data.count)).catch(() => {});
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const handleLogout = () => { logout(); navigate('/'); };

  const isActive = (path) => location.pathname.startsWith(path);
  const currentLang = LANGUAGES.find(l => l.code === lang);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (langOpen && btnRef.current && !btnRef.current.contains(e.target) && langDropRef.current && !langDropRef.current.contains(e.target)) setLangOpen(false);
      if (userMenuOpen && userBtnRef.current && !userBtnRef.current.contains(e.target) && userDropRef.current && !userDropRef.current.contains(e.target)) setUserMenuOpen(false);
      if (adminMenuOpen && adminBtnRef.current && !adminBtnRef.current.contains(e.target) && adminDropRef.current && !adminDropRef.current.contains(e.target)) setAdminMenuOpen(false);
      if (searchOpen && searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [langOpen, userMenuOpen, adminMenuOpen, searchOpen]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) navigate(`/movies?search=${encodeURIComponent(searchQuery.trim())}`);
    setSearchOpen(false);
    setSearchQuery('');
  };

  const bgClass = isHome && !scrolled
    ? 'bg-gradient-to-b from-black/80 via-black/40 to-transparent'
    : 'bg-zinc-950/95 backdrop-blur-md border-b border-white/5';

  return (
    <nav className={`fixed top-0 left-0 right-0 z-[100] px-6 sm:px-12 h-[68px] flex items-center gap-6 transition-all duration-500 ${bgClass}`}>
      <Link to="/" className="text-xl font-black text-white tracking-tight hover:text-cyan-400 transition-colors shrink-0">
        <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">AP</span>
        <span className="hidden sm:inline ml-2 font-light text-white/60">| Auditorio</span>
      </Link>

      {user && (
        <div className="hidden md:flex items-center gap-1">
          <Link to="/" className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all duration-200 ${location.pathname === '/' ? 'text-white font-bold' : 'text-white/60 hover:text-white hover:bg-white/5'}`}>Inicio</Link>
          <Link to="/movies" className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all duration-200 ${isActive('/movies') && !isActive('/movies/new') && !isActive('/movies/edit') ? 'text-white font-bold' : 'text-white/60 hover:text-white hover:bg-white/5'}`}>Eventos</Link>
          {isAdmin && (
            <div className="relative" ref={adminBtnRef}>
              <button onClick={() => { setAdminMenuOpen(!adminMenuOpen); setLangOpen(false); setUserMenuOpen(false); }} className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all duration-200 ${isActive('/admin') ? 'text-white font-bold' : 'text-white/60 hover:text-white hover:bg-white/5'}`}>
                Admin ▾
              </button>
              {adminMenuOpen && createPortal(
                <div ref={adminDropRef} className="fixed bg-zinc-900 border border-white/10 rounded-lg shadow-2xl overflow-hidden z-[9999] min-w-[180px]" style={{ top: adminBtnRef.current?.getBoundingClientRect().bottom + 6, left: adminBtnRef.current?.getBoundingClientRect().left }}>
                  <Link to="/admin/calendar" className="block px-4 py-2.5 text-sm text-white/60 hover:text-white hover:bg-white/5 transition-colors" onClick={() => setAdminMenuOpen(false)}>Calendario</Link>
                  <Link to="/admin/genres" className="block px-4 py-2.5 text-sm text-white/60 hover:text-white hover:bg-white/5 transition-colors" onClick={() => setAdminMenuOpen(false)}>Géneros</Link>
                  <Link to="/admin/rooms" className="block px-4 py-2.5 text-sm text-white/60 hover:text-white hover:bg-white/5 transition-colors" onClick={() => setAdminMenuOpen(false)}>Salas</Link>
                  <Link to="/admin/seats" className="block px-4 py-2.5 text-sm text-white/60 hover:text-white hover:bg-white/5 transition-colors" onClick={() => setAdminMenuOpen(false)}>Butacas</Link>
                  <Link to="/admin/showtimes" className="block px-4 py-2.5 text-sm text-white/60 hover:text-white hover:bg-white/5 transition-colors" onClick={() => setAdminMenuOpen(false)}>Funciones</Link>
                  <Link to="/admin/users" className="block px-4 py-2.5 text-sm text-white/60 hover:text-white hover:bg-white/5 transition-colors" onClick={() => setAdminMenuOpen(false)}>Usuarios</Link>
                  <Link to="/admin/checkin" className="block px-4 py-2.5 text-sm text-white/60 hover:text-white hover:bg-white/5 transition-colors" onClick={() => setAdminMenuOpen(false)}>Check-in</Link>
                  <Link to="/admin/notifications" className="block px-4 py-2.5 text-sm text-white/60 hover:text-white hover:bg-white/5 transition-colors" onClick={() => setAdminMenuOpen(false)}>Notificaciones</Link>
                  <Link to="/admin/analytics" className="block px-4 py-2.5 text-sm text-white/60 hover:text-white hover:bg-white/5 transition-colors" onClick={() => setAdminMenuOpen(false)}>Analíticas</Link>
                  <div className="border-t border-white/5 my-1" />
                  <Link to="/movies/new" className="block px-4 py-2.5 text-sm text-white/60 hover:text-white hover:bg-white/5 transition-colors" onClick={() => setAdminMenuOpen(false)}>+ Nuevo Evento</Link>
                </div>,
                document.body
              )}
            </div>
          )}
        </div>
      )}

      <div className="ml-auto flex items-center gap-3">
        <div ref={searchRef} className="relative">
          {searchOpen ? (
            <form onSubmit={handleSearchSubmit} className="flex items-center bg-zinc-900 border border-white/10 rounded-md overflow-hidden transition-all duration-300">
              <input className="w-48 px-3 py-1.5 bg-transparent border-none text-white text-sm outline-none placeholder:text-white/20" type="text" placeholder="Buscar..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} autoFocus />
              <button type="submit" className="px-2.5 py-1.5 text-white/40 hover:text-white transition-colors">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
              </button>
            </form>
          ) : (
            <button onClick={() => setSearchOpen(true)} className="p-2 text-white/40 hover:text-white transition-colors">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
            </button>
          )}
        </div>

        {user && (
          <Link to="/notifications" className="relative p-2 text-white/40 hover:text-white transition-colors">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
            {unread > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 rounded-full text-[9px] font-bold text-white flex items-center justify-center">{unread > 9 ? '9+' : unread}</span>
            )}
          </Link>
        )}

        <div className="hidden sm:block" ref={btnRef}>
          <button onClick={() => { setLangOpen(!langOpen); setUserMenuOpen(false); setAdminMenuOpen(false); }} className="flex items-center gap-1.5 px-2 py-1 text-xs text-white/40 hover:text-white/70 transition-colors">
            {currentLang.flag} <span className="hidden md:inline">{currentLang.label}</span> <span className="text-[8px]">▾</span>
          </button>
        </div>
        {langOpen && createPortal(
          <div ref={langDropRef} className="fixed bg-zinc-900 border border-white/10 rounded-lg shadow-2xl overflow-hidden z-[9999] min-w-[130px]" style={{ top: btnRef.current?.getBoundingClientRect().bottom + 6, left: btnRef.current?.getBoundingClientRect().left }}>
            {LANGUAGES.map(l => (
              <button key={l.code} className={`w-full px-3.5 py-2 text-left text-sm flex gap-2 items-center transition-colors ${lang === l.code ? 'text-white bg-white/5 font-bold' : 'text-white/50 hover:text-white hover:bg-white/5'}`} onClick={() => { setLang(l.code); setLangOpen(false); }}>
                {l.flag} {l.label}
              </button>
            ))}
          </div>,
          document.body
        )}

        {user ? (
          <>
            <button ref={userBtnRef} onClick={() => { setUserMenuOpen(!userMenuOpen); setLangOpen(false); setAdminMenuOpen(false); }} className="w-8 h-8 rounded-md bg-gradient-to-br from-cyan-500 to-purple-600 text-white text-xs font-bold flex items-center justify-center hover:ring-2 hover:ring-white/20 transition-all">
              {user[0].toUpperCase()}
            </button>
            {userMenuOpen && createPortal(
              <div ref={userDropRef} className="fixed bg-zinc-900 border border-white/10 rounded-lg shadow-2xl overflow-hidden z-[9999] min-w-[180px]" style={{ top: userBtnRef.current?.getBoundingClientRect().bottom + 6, right: 20 }}>
                <div className="px-4 py-3 border-b border-white/5">
                  <p className="text-white text-sm font-medium">{user}</p>
                  {isAdmin && <span className="text-[10px] text-cyan-400 uppercase tracking-wider">Admin</span>}
                </div>
                <Link to="/tickets" className="block px-4 py-2.5 text-sm text-white/50 hover:text-white hover:bg-white/5 transition-colors" onClick={() => setUserMenuOpen(false)}>Mis Tickets</Link>
                <Link to="/notifications" className="block px-4 py-2.5 text-sm text-white/50 hover:text-white hover:bg-white/5 transition-colors" onClick={() => setUserMenuOpen(false)}>Notificaciones</Link>
                <button onClick={handleLogout} className="w-full px-4 py-2.5 text-left text-sm text-white/50 hover:text-white hover:bg-white/5 transition-colors flex items-center gap-2">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                  Cerrar sesión
                </button>
              </div>,
              document.body
            )}
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Link to="/login" className="px-4 py-1.5 text-sm text-white/60 hover:text-white transition-colors">Iniciar sesión</Link>
            <Link to="/register" className="px-4 py-1.5 text-sm bg-white/10 hover:bg-white/15 text-white rounded-md transition-all font-medium">Registrarse</Link>
          </div>
        )}
      </div>
    </nav>
  );
}
