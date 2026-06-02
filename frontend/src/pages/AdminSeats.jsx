import { useState, useEffect } from 'react';
import { getShowtimes, getSeats, toggleSeat, getSeatsStats, getShowtime } from '../api/api';
import { useToast } from '../context/ToastContext';
import { motion } from 'framer-motion';

export default function AdminSeats() {
  const [showtimes, setShowtimes] = useState([]);
  const [selectedShowtimeId, setSelectedShowtimeId] = useState('');
  const [seats, setSeats] = useState([]);
  const [stats, setStats] = useState(null);
  const [showtime, setShowtime] = useState(null);
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  useEffect(() => {
    getShowtimes().then(res => setShowtimes(res.data)).catch(() => {});
  }, []);

  const loadSeats = async (showtimeId) => {
    setLoading(true);
    try {
      const [seatsRes, statsRes, stRes] = await Promise.all([
        getSeats(showtimeId),
        getSeatsStats(showtimeId),
        getShowtime(showtimeId),
      ]);
      setSeats(seatsRes.data);
      setStats(statsRes.data);
      setShowtime(stRes.data);
    } catch {
      toast('Error al cargar butacas', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectShowtime = (e) => {
    const id = e.target.value;
    setSelectedShowtimeId(id);
    if (id) loadSeats(id);
    else { setSeats([]); setStats(null); setShowtime(null); }
  };

  const handleToggle = async (seatId) => {
    try {
      const res = await toggleSeat(seatId);
      setSeats(prev => prev.map(s => s.id === seatId ? res.data : s));
      const statsRes = await getSeatsStats(selectedShowtimeId);
      setStats(statsRes.data);
    } catch {
      toast('Error al cambiar estado de la butaca', 'error');
    }
  };

  const totalIncome = stats && showtime?.price ? (stats.occupied * showtime.price) : 0;

  const formatDate = (dt) => {
    if (!dt) return '';
    return new Date(dt).toLocaleString('es-AR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-black px-6 sm:px-12 py-8">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-xl font-bold text-white mb-1">Gestión de Butacas</h2>
        <p className="text-sm text-white/30 mb-8">Seleccioná una función para administrar sus butacas</p>

        <div className="max-w-xs mb-8">
          <select
            className="w-full px-4 py-3 bg-zinc-900/80 border border-white/10 rounded-xl text-white text-sm outline-none transition-all duration-300 focus:border-cyan-500/40 appearance-none"
            value={selectedShowtimeId}
            onChange={handleSelectShowtime}
          >
            <option value="" className="bg-zinc-900">Seleccionar función</option>
            {showtimes.map(s => (
              <option key={s.id} value={s.id} className="bg-zinc-900">
                {s.movieTitle} - {formatDate(s.startTime)} ({s.roomName})
              </option>
            ))}
          </select>
        </div>

        {selectedShowtimeId && (
          <>
            {stats && showtime && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-zinc-900/50 border border-white/5 rounded-xl p-4">
                  <p className="text-white/40 text-[10px] uppercase tracking-wider font-medium">Total</p>
                  <p className="text-2xl font-black text-white mt-1">{stats.total}</p>
                </motion.div>
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="bg-zinc-900/50 border border-white/5 rounded-xl p-4">
                  <p className="text-white/40 text-[10px] uppercase tracking-wider font-medium">Disponibles</p>
                  <p className="text-2xl font-black text-green-400 mt-1">{stats.available}</p>
                </motion.div>
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-zinc-900/50 border border-white/5 rounded-xl p-4">
                  <p className="text-white/40 text-[10px] uppercase tracking-wider font-medium">Ocupadas</p>
                  <p className="text-2xl font-black text-red-400 mt-1">{stats.occupied}</p>
                </motion.div>
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="bg-zinc-900/50 border border-white/5 rounded-xl p-4">
                  <p className="text-white/40 text-[10px] uppercase tracking-wider font-medium">Ingreso total</p>
                  <p className="text-2xl font-black text-cyan-400 mt-1">${totalIncome.toFixed(2)}</p>
                  <p className="text-[10px] text-white/20 mt-0.5">${showtime.price} c/u</p>
                </motion.div>
              </div>
            )}

            <div className="bg-zinc-900/30 border border-white/5 rounded-2xl p-6 sm:p-8">
              {loading ? (
                <div className="flex justify-center py-16">
                  <div className="w-8 h-8 border-2 border-white/5 border-t-cyan-400 rounded-full animate-spin" />
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-4 mb-6 text-xs">
                    <span className="flex items-center gap-1.5 text-white/40"><span className="w-3 h-3 rounded bg-green-500/30 border border-green-500/40" /> Disponible</span>
                    <span className="flex items-center gap-1.5 text-white/40"><span className="w-3 h-3 rounded bg-red-500/30 border border-red-500/40" /> Ocupada</span>
                    <span className="flex items-center gap-1.5 text-white/20 ml-auto">
                      Sala: {showtime?.roomName} <span className="text-[10px]">▬▬▬</span>
                    </span>
                  </div>

                  <div className="mb-4 h-2 bg-gradient-to-r from-cyan-500/20 via-purple-500/20 to-cyan-500/20 rounded-full" />

                  <div className="grid grid-cols-10 gap-1.5 sm:gap-2">
                    {seats.map((seat) => {
                      const isOccupied = seat.status === 'OCCUPIED';
                      return (
                        <motion.button
                          key={seat.id}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.15 }}
                          onClick={() => handleToggle(seat.id)}
                          className={`aspect-square rounded-lg text-[9px] sm:text-[11px] font-bold transition-all duration-200 active:scale-90 ${
                            isOccupied
                              ? 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30'
                              : 'bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20'
                          }`}
                          title={`Butaca ${seat.seatNumber}${isOccupied ? ` - ${seat.bookedBy || 'Ocupada'}` : ' - Disponible'}`}
                        >
                          {seat.seatNumber}
                        </motion.button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
