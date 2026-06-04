import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom';
import { getMovie, getShowtimes, getSeats, bookSeat, getTicket, createPayment, getPaymentStatus } from '../api/api';
import { generateTicketPDF } from '../utils/TicketPDF';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { motion } from 'framer-motion';

const TICKET_TYPES = [
  { value: 'ADULT', label: 'General Adulto', price: '$1500', icon: '👤' },
  { value: 'STUDENT', label: 'General Estudiante', price: '$1000', icon: '🎓' },
  { value: 'CHILD', label: 'Menores (2-9 años)', price: '$500', icon: '🧒' },
];

const SECTOR_COLORS = {
  VIP: { bg: 'bg-amber-500/15', border: 'border-amber-500/30', text: 'text-amber-400', dot: 'bg-amber-400' },
  PLATEA: { bg: 'bg-purple-500/15', border: 'border-purple-500/30', text: 'text-purple-400', dot: 'bg-purple-400' },
  POPULAR: { bg: 'bg-emerald-500/15', border: 'border-emerald-500/30', text: 'text-emerald-400', dot: 'bg-emerald-400' },
};

export default function EventBooking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const toast = useToast();

  const [movie, setMovie] = useState(null);
  const [showtimes, setShowtimes] = useState([]);
  const [selectedShowtime, setSelectedShowtime] = useState(null);
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seatsLoading, setSeatsLoading] = useState(false);
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [form, setForm] = useState({ career: '', ticketType: 'ADULT' });
  const [submitting, setSubmitting] = useState(false);
  const [bookedSeat, setBookedSeat] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const [isPaid, setIsPaid] = useState(false);
  const [checkingPayment, setCheckingPayment] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);

  useEffect(() => {
    Promise.all([
      getMovie(id),
      getShowtimes({ movieId: id }),
    ]).then(([m, s]) => {
      setMovie(m.data);
      setShowtimes(s.data);
    }).catch(() => {
      toast('Error al cargar el evento', 'error');
      navigate('/movies');
    }).finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    const paymentStatus = searchParams.get('payment');
    const seatId = searchParams.get('seat');

    if (paymentStatus && seatId) {
      setCheckingPayment(true);
      getPaymentStatus(seatId)
        .then(res => {
          if (res.data.paid) {
            setIsPaid(true);
            setBookedSeat(Number(seatId));
            toast('¡Pago aprobado!', 'success');
          } else {
            toast('Pago pendiente o no aprobado', 'info');
          }
        })
        .catch(() => {
          toast('Error al verificar el pago', 'error');
        })
        .finally(() => {
          setCheckingPayment(false);
          navigate(`/booking/${id}`, { replace: true });
        });
    }
  }, [searchParams, id, navigate, toast]);

  const handleSelectShowtime = async (showtime) => {
    setSelectedShowtime(showtime);
    setSelectedSeat(null);
    setBookedSeat(null);
    setSeatsLoading(true);
    try {
      const res = await getSeats(showtime.id);
      setSeats(res.data);
    } catch (err) {
      const data = err.response?.data;
      const msg = typeof data === 'object' ? data.error || JSON.stringify(data) : (data || err.message || 'Error al cargar butacas');
      console.error('Error cargando butacas:', err.response?.status, data);
      toast(msg, 'error');
    } finally {
      setSeatsLoading(false);
    }
  };

  const handleSelectSeat = (seat) => {
    if (seat.status === 'OCCUPIED') return;
    setSelectedSeat(prev => prev?.id === seat.id ? null : seat);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSeat) {
      toast('Seleccioná una butaca disponible', 'error');
      return;
    }
    if (!form.career.trim()) {
      toast('Ingresá tu tecnicatura', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await bookSeat(selectedSeat.id, { career: form.career.trim(), ticketType: form.ticketType });
      toast('¡Butaca reservada con éxito!', 'success');
      setBookedSeat(selectedSeat.id);
      setSeats(prev => prev.map(s =>
        s.id === selectedSeat.id ? { ...s, status: 'OCCUPIED', bookedBy: user, bookedByCareer: form.career.trim() } : s
      ));
      setSelectedSeat(null);
      setForm(prev => ({ ...prev, career: '' }));
    } catch {
      toast('Error al reservar la butaca', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePayment = async () => {
    if (!bookedSeat) return;
    setProcessingPayment(true);
    try {
      const res = await createPayment(bookedSeat);
      const { initPoint } = res.data;
      window.location.href = initPoint;
    } catch (err) {
      console.error('Error initiating payment:', err);
      toast(err.response?.data?.error || 'Error al iniciar el pago', 'error');
      setProcessingPayment(false);
    }
  };

  const handleDownloadTicket = async () => {
    if (!bookedSeat) return;
    setDownloading(true);
    try {
      const res = await getTicket(bookedSeat);
      const ticket = res.data;
      const doc = await generateTicketPDF(ticket);
      doc.save(`ticket-${bookedSeat}.pdf`);
    } catch (err) {
      console.error('Error descargando ticket:', err);
      toast(err.message || 'Error al descargar el ticket', 'error');
    } finally {
      setDownloading(false);
    }
  };

  const formatDate = (dt) => {
    if (!dt) return '';
    return new Date(dt).toLocaleString('es-AR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  if (loading) {
    return <div className="min-h-screen bg-black flex items-center justify-center"><div className="w-8 h-8 border-2 border-white/5 border-t-cyan-400 rounded-full animate-spin" /></div>;
  }

  if (!movie) return null;

  const occupied = seats.filter(s => s.status === 'OCCUPIED').length;
  const available = seats.filter(s => s.status === 'AVAILABLE').length;

  return (
    <div className="min-h-screen bg-black px-6 sm:px-12 py-8">
      <div className="max-w-6xl mx-auto">
        <Link to="/movies" className="inline-flex items-center gap-1.5 text-white/30 hover:text-white/60 text-sm mb-6 transition-colors">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
          Volver a eventos
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Event info */}
          <div className="lg:col-span-2">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-zinc-900/50 border border-white/5 rounded-2xl overflow-hidden">
              {movie.posterUrl ? (
                <img src={movie.posterUrl} alt={movie.title} className="w-full aspect-[2/3] object-cover" />
              ) : (
                <div className="w-full aspect-[2/3] bg-gradient-to-br from-zinc-800 to-zinc-900 flex items-center justify-center">
                  <span className="text-6xl text-white/10">🎭</span>
                </div>
              )}
              <div className="p-5">
                <h2 className="text-xl font-bold text-white">{movie.title}</h2>
                {movie.description && <p className="text-sm text-white/30 mt-2 leading-relaxed">{movie.description}</p>}
                <div className="flex flex-wrap gap-3 mt-4 text-xs text-white/40">
                  {movie.genre && <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/5">{movie.genre}</span>}
                  {movie.releaseDate && <span>{new Date(movie.releaseDate).toLocaleDateString()}</span>}
                  {movie.durationMinutes && <span>{movie.durationMinutes} min</span>}
                </div>
              </div>
            </motion.div>

            {/* Showtime selection */}
            {showtimes.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
                className="mt-4 bg-zinc-900/50 border border-white/5 rounded-2xl p-5"
              >
                <h3 className="text-sm font-bold text-white mb-3">Seleccioná una función</h3>
                <div className="space-y-2">
                  {showtimes.map((st) => (
                    <button
                      key={st.id}
                      onClick={() => handleSelectShowtime(st)}
                      className={`w-full text-left px-4 py-3 rounded-xl border transition-all duration-200 ${
                        selectedShowtime?.id === st.id
                          ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-400'
                          : 'bg-white/[0.02] border-white/5 text-white/60 hover:bg-white/[0.04] hover:text-white'
                      }`}
                    >
                      <div className="text-sm font-medium">{formatDate(st.startTime)}</div>
                      <div className="text-xs mt-0.5 opacity-60">
                        {st.roomName} {st.price != null && `· $${st.price.toFixed(2)}`}
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
            {showtimes.length === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
                className="mt-4 bg-zinc-900/50 border border-white/5 rounded-2xl p-5"
              >
                <p className="text-white/40 text-sm text-center py-4">No hay funciones disponibles para este evento</p>
              </motion.div>
            )}

            {/* Booking form */}
            {selectedShowtime && (
              <motion.form
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                onSubmit={handleSubmit}
                className="mt-4 bg-zinc-900/50 border border-white/5 rounded-2xl p-5 space-y-4"
              >
                <h3 className="text-sm font-bold text-white">Tus datos</h3>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-white/30 mb-1.5">Nombre de usuario</label>
                  <input
                    className="w-full px-4 py-3 bg-black/40 border border-white/5 rounded-xl text-white/60 text-sm outline-none cursor-not-allowed"
                    value={user}
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-white/30 mb-1.5">Tecnicatura</label>
                  <input
                    className="w-full px-4 py-3 bg-black/60 border border-white/10 rounded-xl text-white text-sm outline-none transition-all duration-300 placeholder:text-white/20 focus:border-cyan-500/40"
                    value={form.career}
                    onChange={(e) => setForm({ ...form, career: e.target.value })}
                    placeholder="Ej: Tecnicatura en Programación"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-white/30 mb-2">Tipo de entrada</label>
                  <div className="grid grid-cols-1 gap-2">
                    {TICKET_TYPES.map(t => (
                      <button
                        key={t.value}
                        type="button"
                        onClick={() => setForm({ ...form, ticketType: t.value })}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all duration-200 ${
                          form.ticketType === t.value
                            ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-400'
                            : 'bg-white/[0.02] border-white/5 text-white/60 hover:bg-white/[0.04] hover:text-white'
                        }`}
                      >
                        <span className="text-lg">{t.icon}</span>
                        <div className="flex-1">
                          <div className="text-sm font-medium">{t.label}</div>
                        </div>
                        <span className="text-xs font-semibold">{t.price}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-white/5">
                  <div className="flex justify-between text-sm mb-3">
                    <span className="text-white/40">Butaca seleccionada</span>
                    <span className="text-white font-medium">{selectedSeat ? `#${selectedSeat.seatNumber}` : '—'}</span>
                  </div>
                  <button
                    type="submit"
                    disabled={submitting || !selectedSeat}
                    className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl text-white text-sm font-semibold tracking-wide transition-all duration-300 hover:from-cyan-400 hover:to-blue-500 hover:shadow-[0_0_30px_rgba(0,212,255,0.25)] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {submitting ? 'Reservando...' : selectedSeat ? 'Confirmar reserva' : 'Seleccioná una butaca'}
                  </button>
                  {bookedSeat && (
                    <div className="mt-3 space-y-2">
                      {checkingPayment ? (
                        <div className="flex items-center justify-center py-3">
                          <div className="w-5 h-5 border-2 border-white/5 border-t-cyan-400 rounded-full animate-spin" />
                          <span className="ml-2 text-xs text-white/40">Verificando pago...</span>
                        </div>
                      ) : isPaid ? (
                        <button
                          type="button"
                          onClick={handleDownloadTicket}
                          disabled={downloading}
                          className="w-full py-3 bg-emerald-600/30 border border-emerald-500/30 rounded-xl text-emerald-400 text-sm font-semibold transition-all duration-300 hover:bg-emerald-600/40 hover:border-emerald-400/50 disabled:opacity-40"
                        >
                          {downloading ? 'Generando...' : 'Descargar Ticket PDF'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handlePayment}
                          disabled={processingPayment}
                          className="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-xl text-white text-sm font-semibold transition-all duration-300 hover:from-blue-500 hover:to-cyan-400 hover:shadow-[0_0_25px_rgba(0,212,255,0.25)] disabled:opacity-40"
                        >
                          {processingPayment ? 'Iniciando pago...' : 'Pagar con Mercado Pago'}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </motion.form>
            )}
          </div>

          {/* Seat map */}
          <div className="lg:col-span-3">
            {selectedShowtime ? (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white">Butacas</h3>
                    <p className="text-xs text-white/30">
                      {seatsLoading ? 'Cargando...' : `${available} disponibles · ${occupied} ocupadas`}
                      <span className="ml-2 text-white/20">· Sala: {selectedShowtime.roomName}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="flex items-center gap-1.5 text-amber-400"><span className="w-3 h-3 rounded bg-amber-400/30 border border-amber-400/40" /> VIP</span>
                    <span className="flex items-center gap-1.5 text-purple-400"><span className="w-3 h-3 rounded bg-purple-400/30 border border-purple-400/40" /> Platea</span>
                    <span className="flex items-center gap-1.5 text-emerald-400"><span className="w-3 h-3 rounded bg-emerald-400/30 border border-emerald-400/40" /> Popular</span>
                    <span className="flex items-center gap-1.5 text-red-400"><span className="w-3 h-3 rounded bg-red-500/30 border border-red-500/40" /> Ocupada</span>
                    <span className="flex items-center gap-1.5 text-cyan-400"><span className="w-3 h-3 rounded bg-cyan-500 border border-cyan-400" /> Seleccionada</span>
                  </div>
                </div>

                <div className="bg-zinc-900/30 border border-white/5 rounded-2xl p-6 sm:p-8">
                  <div className="mb-4 h-2 bg-gradient-to-r from-cyan-500/20 via-purple-500/20 to-cyan-500/20 rounded-full text-center text-[8px] text-white/20 flex items-center justify-center">PANTALLA</div>

                  {seatsLoading ? (
                    <div className="flex justify-center py-16">
                      <div className="w-8 h-8 border-2 border-white/5 border-t-cyan-400 rounded-full animate-spin" />
                    </div>
                  ) : (
                    <div className="grid grid-cols-10 gap-1.5 sm:gap-2">
                      {seats.map((seat) => {
                        const isOccupied = seat.status === 'OCCUPIED';
                        const isSelected = selectedSeat?.id === seat.id;
                        const sector = seat.sector || 'POPULAR';
                        const sc = SECTOR_COLORS[sector] || SECTOR_COLORS.POPULAR;
                        return (
                          <motion.button
                            key={seat.id}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.12 }}
                            type="button"
                            disabled={isOccupied}
                            onClick={() => handleSelectSeat(seat)}
                            className={`aspect-square rounded-lg text-[9px] sm:text-[11px] font-bold transition-all duration-200 active:scale-90 ${
                              isSelected
                                ? 'bg-cyan-500 text-white border border-cyan-400 scale-110 shadow-[0_0_15px_rgba(0,212,255,0.3)]'
                                : isOccupied
                                  ? 'bg-red-500/15 text-red-400/50 border border-red-500/20 cursor-not-allowed'
                                  : `${sc.bg} ${sc.text} border ${sc.border} hover:opacity-80 hover:scale-105 cursor-pointer`
                            }`}
                            title={`Butaca ${seat.seatNumber} · ${sector}${isOccupied ? ` - ${seat.bookedBy || 'Ocupada'}` : ' - Disponible'}`}
                          >
                            {seat.seatNumber}
                          </motion.button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </motion.div>
            ) : (
              <div className="bg-zinc-900/30 border border-white/5 rounded-2xl p-12 flex items-center justify-center">
                <p className="text-white/20 text-sm text-center">
                  Seleccioná una función para ver las butacas disponibles
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
