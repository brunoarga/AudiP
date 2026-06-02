import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../api/api';
import { useToast } from '../context/ToastContext';
import { motion } from 'framer-motion';

export default function Register() {
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      toast('¡Registrado exitosamente!', 'success');
      setTimeout(() => navigate('/'), 1200);
    } catch (err) {
      toast(err.response?.data || 'Error al registrarse', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(0,212,255,0.06),transparent_60%),radial-gradient(ellipse_at_bottom,rgba(123,47,247,0.04),transparent_60%)]" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-[400px]"
      >
        <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500/20 via-purple-500/20 to-cyan-500/20 rounded-2xl blur-2xl" />

        <div className="relative bg-zinc-950/90 backdrop-blur-xl border border-white/5 rounded-2xl p-8 sm:p-10">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-black text-white tracking-tight">
              <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">AP</span>
              <span className="font-light text-white/40 ml-2">| Auditorio</span>
            </h1>
            <h2 className="text-lg font-medium text-white mt-6">Crear cuenta</h2>
            <p className="text-sm text-white/30 mt-1">Registrate para acceder a la plataforma</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <input
                className="w-full px-4 py-3.5 bg-black/60 border border-white/10 rounded-xl text-white text-sm outline-none transition-all duration-300 placeholder:text-white/20 focus:border-cyan-500/40 focus:shadow-[0_0_0_3px_rgba(0,212,255,0.04)]"
                placeholder="Usuario"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                required
              />
            </div>
            <div>
              <input
                className="w-full px-4 py-3.5 bg-black/60 border border-white/10 rounded-xl text-white text-sm outline-none transition-all duration-300 placeholder:text-white/20 focus:border-cyan-500/40 focus:shadow-[0_0_0_3px_rgba(0,212,255,0.04)]"
                type="email"
                placeholder="Correo electrónico"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div>
              <input
                className="w-full px-4 py-3.5 bg-black/60 border border-white/10 rounded-xl text-white text-sm outline-none transition-all duration-300 placeholder:text-white/20 focus:border-cyan-500/40 focus:shadow-[0_0_0_3px_rgba(0,212,255,0.04)]"
                type="password"
                placeholder="Contraseña"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="relative w-full py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl text-white text-sm font-semibold tracking-wide transition-all duration-300 hover:from-cyan-400 hover:to-blue-500 hover:shadow-[0_0_30px_rgba(0,212,255,0.25)] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed overflow-hidden"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Creando cuenta...
                </span>
              ) : 'Crear cuenta'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-white/20">
              ¿Ya tienes cuenta?{' '}
              <Link to="/login" className="text-white/60 hover:text-cyan-400 transition-colors font-medium">
                Iniciar sesión
              </Link>
            </p>
          </div>

          <div className="mt-6 pt-6 border-t border-white/5">
            <p className="text-[10px] text-center text-white/10 tracking-wider uppercase">
              Plataforma Digital · Auditorio Polivalente
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
