import { useState, useEffect } from 'react';
import { getMyTickets, getTicket, getPaymentStatus, createPayment } from '../api/api';
import { useToast } from '../context/ToastContext';
import { generateTicketPDF } from '../utils/TicketPDF';
import { motion } from 'framer-motion';

export default function MisTickets() {
  const toast = useToast();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [downloading, setDownloading] = useState(null);
  const [paymentStatuses, setPaymentStatuses] = useState({});
  const [processingPayment, setProcessingPayment] = useState(null);

  const loadTickets = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getMyTickets();
      setTickets(res.data);

      const statuses = {};
      for (const ticket of res.data) {
        try {
          const paymentRes = await getPaymentStatus(ticket.ticketId);
          statuses[ticket.ticketId] = paymentRes.data;
        } catch {
          statuses[ticket.ticketId] = { paid: false, status: 'UNKNOWN' };
        }
      }
      setPaymentStatuses(statuses);
    } catch (err) {
      const msg = err.response?.status === 401
        ? 'Sesión expirada. Iniciá sesión de nuevo.'
        : 'Error al cargar tus tickets';
      setError(msg);
      toast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const handleDownload = async (seatId) => {
    setDownloading(seatId);
    try {
      const res = await getTicket(seatId);
      const doc = await generateTicketPDF(res.data);
      doc.save(`ticket-${seatId}.pdf`);
    } catch (err) {
      console.error('Error descargando ticket:', err);
      toast(err.message || 'Error al descargar el ticket', 'error');
    } finally {
      setDownloading(null);
    }
  };

  const handlePayment = async (seatId) => {
    setProcessingPayment(seatId);
    try {
      const res = await createPayment(seatId);
      const { initPoint } = res.data;
      window.location.href = initPoint;
    } catch (err) {
      console.error('Error initiating payment:', err);
      toast(err.response?.data?.error || 'Error al iniciar el pago', 'error');
      setProcessingPayment(null);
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
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-white/5 border-t-cyan-400 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black px-6 sm:px-12 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Mis Tickets</h1>
            <p className="text-sm text-white/30 mt-1">
              {tickets.length > 0
                ? `${tickets.length} reserva${tickets.length !== 1 ? 's' : ''}`
                : 'Tus tickets aparecen acá después de reservar'}
            </p>
          </div>
          {error && (
            <button
              onClick={loadTickets}
              className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white/60 text-xs hover:bg-white/10 transition-colors"
            >
              Reintentar
            </button>
          )}
        </div>

        {error ? (
          <div className="bg-zinc-900/30 border border-white/5 rounded-2xl p-12 text-center">
            <p className="text-red-400/80 text-sm">{error}</p>
          </div>
        ) : tickets.length === 0 ? (
          <div className="bg-zinc-900/30 border border-white/5 rounded-2xl p-12 text-center">
            <p className="text-white/20 text-sm">No tenés tickets activos</p>
          </div>
        ) : (
          <div className="space-y-3">
            {tickets.map((ticket, i) => (
              <motion.div
                key={ticket.ticketId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="bg-zinc-900/50 border border-white/5 rounded-2xl p-5 flex items-center gap-5"
              >
                {ticket.moviePoster && (
                  <img
                    src={ticket.moviePoster}
                    alt={ticket.movieTitle}
                    className="w-16 h-20 rounded-lg object-cover flex-shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-semibold text-sm truncate">{ticket.movieTitle || 'Sin título'}</h3>
                  <p className="text-xs text-white/40 mt-0.5">
                    Sala {ticket.roomName || '—'} · Butaca #{ticket.seatNumber}
                  </p>
                  <p className="text-xs text-white/30">
                    {formatDate(ticket.showtimeDate)}
                    {ticket.price != null && ` · $${Number(ticket.price).toFixed(2)}`}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                      ticket.checkedIn
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    }`}>
                      {ticket.checkedIn ? 'Asistió' : 'Pendiente'}
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                      paymentStatuses[ticket.ticketId]?.paid
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                        : 'bg-red-500/10 text-red-400 border border-red-500/20'
                    }`}>
                      {paymentStatuses[ticket.ticketId]?.paid ? 'Pagado' : 'Sin pagar'}
                    </span>
                  </div>
                </div>
                {paymentStatuses[ticket.ticketId]?.paid ? (
                  <button
                    onClick={() => handleDownload(ticket.ticketId)}
                    disabled={downloading === ticket.ticketId}
                    className="flex-shrink-0 px-4 py-2.5 bg-emerald-600/20 border border-emerald-500/25 rounded-xl text-emerald-400 text-xs font-semibold transition-all duration-200 hover:bg-emerald-600/30 hover:border-emerald-400/40 disabled:opacity-40"
                  >
                    {downloading === ticket.ticketId ? '...' : 'PDF'}
                  </button>
                ) : (
                  <button
                    onClick={() => handlePayment(ticket.ticketId)}
                    disabled={processingPayment === ticket.ticketId}
                    className="flex-shrink-0 px-4 py-2.5 bg-blue-600/20 border border-blue-500/25 rounded-xl text-blue-400 text-xs font-semibold transition-all duration-200 hover:bg-blue-600/30 hover:border-blue-400/40 disabled:opacity-40"
                  >
                    {processingPayment === ticket.ticketId ? '...' : 'Pagar'}
                  </button>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
