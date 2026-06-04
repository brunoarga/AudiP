import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="relative border-t border-white/5">
      <div className="absolute inset-0 bg-gradient-to-b from-zinc-950 to-black pointer-events-none" />

      <div className="relative z-[1] max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">

          {/* Marca */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2 mb-4">
              <span className="text-2xl font-black text-white tracking-tight">Cine<span className="text-cyan-400">&</span>Cultura</span>
            </Link>
            <p className="text-xs text-white/30 leading-relaxed max-w-xs mb-6">
              El Auditorio Polivalente te ofrece lo mejor del cine, teatro y música en un espacio único con la más alta calidad de servicio.
            </p>
            <div className="flex items-center gap-3">
              <a href="#" className="w-8 h-8 rounded-lg bg-white/5 border border-white/5 flex items-center justify-center text-white/40 hover:text-cyan-400 hover:border-cyan-500/30 hover:bg-cyan-500/5 transition-all duration-300" aria-label="Instagram">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
                </svg>
              </a>
              <a href="#" className="w-8 h-8 rounded-lg bg-white/5 border border-white/5 flex items-center justify-center text-white/40 hover:text-cyan-400 hover:border-cyan-500/30 hover:bg-cyan-500/5 transition-all duration-300" aria-label="Facebook">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
                </svg>
              </a>
              <a href="#" className="w-8 h-8 rounded-lg bg-white/5 border border-white/5 flex items-center justify-center text-white/40 hover:text-cyan-400 hover:border-cyan-500/30 hover:bg-cyan-500/5 transition-all duration-300" aria-label="YouTube">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19.1c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Links rápidos */}
          <div>
            <h4 className="text-[0.6rem] tracking-[3px] uppercase text-white/50 font-semibold mb-4">Navegación</h4>
            <ul className="space-y-2.5">
              <li><Link to="/" className="text-xs text-white/30 hover:text-cyan-400 transition-colors duration-300">Inicio</Link></li>
              <li><Link to="/movies" className="text-xs text-white/30 hover:text-cyan-400 transition-colors duration-300">Eventos</Link></li>
              <li><Link to="/login" className="text-xs text-white/30 hover:text-cyan-400 transition-colors duration-300">Iniciar Sesión</Link></li>
              <li><Link to="/register" className="text-xs text-white/30 hover:text-cyan-400 transition-colors duration-300">Registrarse</Link></li>
            </ul>
          </div>

          {/* Contacto */}
          <div>
            <h4 className="text-[0.6rem] tracking-[3px] uppercase text-white/50 font-semibold mb-4">Contacto</h4>
            <ul className="space-y-2.5">
              <li className="flex items-center gap-2 text-xs text-white/30">
                <svg className="w-3 h-3 text-cyan-400/50 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                Av. Principal 1234, Ciudad
              </li>
              <li className="flex items-center gap-2 text-xs text-white/30">
                <svg className="w-3 h-3 text-cyan-400/50 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                +54 11 1234-5678
              </li>
              <li className="flex items-center gap-2 text-xs text-white/30">
                <svg className="w-3 h-3 text-cyan-400/50 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                info@cinecultura.com
              </li>
            </ul>
          </div>

          {/* Horarios */}
          <div>
            <h4 className="text-[0.6rem] tracking-[3px] uppercase text-white/50 font-semibold mb-4">Horarios</h4>
            <ul className="space-y-2.5">
              <li className="text-xs text-white/30">Lunes a Viernes: 10:00 - 20:00</li>
              <li className="text-xs text-white/30">Sábados: 10:00 - 22:00</li>
              <li className="text-xs text-white/30">Domingos: 12:00 - 20:00</li>
              <li className="text-xs text-white/30">Feriados: 12:00 - 22:00</li>
            </ul>
          </div>
        </div>

        {/* Línea inferior */}
        <div className="mt-12 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[10px] text-white/20 tracking-wide">
            &copy; 2026 Cine & Cultura — Auditorio Polivalente. Todos los derechos reservados.
          </p>
          <div className="flex items-center gap-4">
            <a href="#" className="text-[10px] text-white/20 hover:text-white/40 transition-colors duration-300">Términos</a>
            <a href="#" className="text-[10px] text-white/20 hover:text-white/40 transition-colors duration-300">Privacidad</a>
            <a href="#" className="text-[10px] text-white/20 hover:text-white/40 transition-colors duration-300">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
