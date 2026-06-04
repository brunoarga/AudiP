import { useState, useEffect, useRef } from 'react';
import { searchTickets, getTicketsByShowtime, checkInSeat, getShowtimes, decodeQr } from '../api/api';
import { useToast } from '../context/ToastContext';
import { motion } from 'framer-motion';

export default function AdminCheckin() {
  const [tab, setTab] = useState('quick');
  const [ticketId, setTicketId] = useState('');
  const [username, setUsername] = useState('');
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showtimes, setShowtimes] = useState([]);
  const [selectedShowtime, setSelectedShowtime] = useState('');
  const [showtimeTickets, setShowtimeTickets] = useState([]);
  const [checkingIn, setCheckingIn] = useState(null);
  const toast = useToast();

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const scanningRef = useRef(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [scanResult, setScanResult] = useState(null);

  useEffect(() => {
    getShowtimes().then(r => setShowtimes(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: 640, height: 480 }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
      setScanResult(null);
      scanningRef.current = true;
      scanLoop();
    } catch {
      toast('No se pudo acceder a la cámara', 'error');
    }
  };

  const stopCamera = () => {
    scanningRef.current = false;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const scanLoop = () => {
    if (!scanningRef.current) return;
    captureAndDecode();
    setTimeout(scanLoop, 1500);
  };

  const captureAndDecode = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);

    canvas.toBlob(async (blob) => {
      if (!blob) return;
      try {
        const res = await decodeQr(blob);
        const text = res.data.text;
        if (text && text.startsWith('TICKET:')) {
          const idStr = text.split('|')[0].replace('TICKET:', '');
          const id = parseInt(idStr);
          if (!isNaN(id)) {
            scanningRef.current = false;
            setScanResult({ status: 'checking', ticketId: id });
            try {
              await checkInSeat(id);
              setScanResult({ status: 'success', ticketId: id });
              toast(`Check-in exitoso del ticket #${id}`, 'success');
            } catch {
              setScanResult({ status: 'error', ticketId: id });
              toast('Error en check-in (ticket no existe o ya confirmado)', 'error');
            }
            setTimeout(() => {
              setScanResult(null);
              if (cameraActive) {
                scanningRef.current = true;
                scanLoop();
              }
            }, 2000);
          }
        }
      } catch {
        // no QR in frame, continue scanning
      }
    }, 'image/png');
  };

  const handleQuickCheckin = async () => {
    if (!ticketId.trim()) return;
    setCheckingIn('quick');
    try {
      await checkInSeat(parseInt(ticketId));
      toast('Check-in exitoso', 'success');
      setTicketId('');
    } catch {
      toast('Error en check-in (ticket no existe o ya confirmado)', 'error');
    } finally {
      setCheckingIn(null);
    }
  };

  const handleSearchUser = async () => {
    if (!username.trim()) return;
    setLoading(true);
    try {
      const res = await searchTickets(username);
      setTickets(res.data);
      if (res.data.length === 0) toast('Sin tickets para ese usuario', 'info');
    } catch {
      toast('Error al buscar tickets', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckinTicket = async (seatId) => {
    setCheckingIn(seatId);
    try {
      await checkInSeat(seatId);
      toast('Check-in exitoso', 'success');
      setTickets(prev => prev.map(t => t.ticketId === seatId ? { ...t, checkedIn: true } : t));
      setShowtimeTickets(prev => prev.map(t => t.ticketId === seatId ? { ...t, checkedIn: true } : t));
    } catch {
      toast('Error en check-in', 'error');
    } finally {
      setCheckingIn(null);
    }
  };

  const handleShowtimeSelect = async (e) => {
    const id = e.target.value;
    setSelectedShowtime(id);
    if (!id) { setShowtimeTickets([]); return; }
    setLoading(true);
    try {
      const res = await getTicketsByShowtime(parseInt(id));
      setShowtimeTickets(res.data);
    } catch {
      toast('Error al cargar tickets', 'error');
    } finally {
      setLoading(false);
    }
  };

  const ticketCard = (t, source) => (
    <motion.div
      key={t.ticketId}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#1e1e2e] border border-[#2a2a3e] rounded-xl p-5 flex flex-col"
    >
      <div className="flex gap-5">
        <img
          src={t.moviePoster || '/placeholder.jpg'}
          alt={t.movieTitle}
          className="w-20 h-28 rounded-lg object-cover shrink-0"
        />
        <div className="flex-1 min-w-0">
          <h4 className="font-bold text-white text-lg truncate">{t.movieTitle}</h4>
          <p className="text-gray-400 text-sm mt-1">{t.roomName}</p>
          <p className="text-gray-400 text-sm">
            {new Date(t.showtimeDate).toLocaleDateString('es-ES', {
              weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
              hour: '2-digit', minute: '2-digit'
            })}
          </p>
          <p className="text-amber-400 text-sm mt-1">
            Butaca {String(t.seatNumber).padStart(2, '0')} &middot; ${t.price}
          </p>
          {source === 'user' && (
            <p className="text-gray-400 text-xs mt-1">Usuario: {t.bookedBy}</p>
          )}
          <span className={`inline-block mt-2 px-2 py-0.5 rounded-full text-xs font-semibold ${
            t.checkedIn ? 'bg-green-600 text-white' : 'bg-yellow-600 text-white'
          }`}>
            {t.checkedIn ? 'Asistió' : 'Pendiente'}
          </span>
        </div>
      </div>
      <div className="flex gap-2 mt-4">
        {!t.checkedIn && (
          <button
            onClick={() => handleCheckinTicket(t.ticketId)}
            disabled={checkingIn === t.ticketId}
            className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
          >
            {checkingIn === t.ticketId ? 'Procesando...' : 'Check-in'}
          </button>
        )}
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-[#0e0e1a] p-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto"
      >
        <h1 className="text-3xl font-bold text-white mb-2">Check-in</h1>
        <p className="text-gray-400 mb-6">Confirma la asistencia de los asistentes</p>

        <div className="flex gap-2 mb-8 border-b border-[#2a2a3e] pb-2 flex-wrap">
          {[
            { key: 'scan', label: 'Escanear QR' },
            { key: 'quick', label: 'Check-in rápido' },
            { key: 'user', label: 'Buscar por usuario' },
            { key: 'showtime', label: 'Por función' },
          ].map(t => (
            <button
              key={t.key}
              onClick={() => {
                if (t.key !== 'scan') stopCamera();
                setTab(t.key);
              }}
              className={`px-5 py-2 rounded-lg font-medium text-sm transition-colors ${
                tab === t.key
                  ? 'bg-emerald-600 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-[#1e1e2e]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'scan' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-lg mx-auto"
          >
            <div className="bg-[#1e1e2e] border border-[#2a2a3e] rounded-xl p-6">
              <h2 className="text-lg font-semibold text-white mb-3">Escanear QR del ticket</h2>
              <p className="text-gray-400 text-sm mb-4">
                Apunta la cámara al código QR del ticket. La confirmación se hará automáticamente.
              </p>

              <div className="relative bg-black rounded-xl overflow-hidden mb-4 aspect-[4/3] flex items-center justify-center">
                {!cameraActive ? (
                  <button
                    onClick={startCamera}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-3 rounded-lg transition-colors"
                  >
                    Activar cámara
                  </button>
                ) : (
                  <>
                    <video
                      ref={videoRef}
                      className="absolute inset-0 w-full h-full object-cover"
                      playsInline
                      muted
                    />
                    <canvas ref={canvasRef} className="hidden" />

                    {scanResult && (
                      <div className={`absolute inset-0 flex items-center justify-center bg-black/60 transition-all ${
                        scanResult.status === 'success' ? 'ring-4 ring-emerald-500' :
                        scanResult.status === 'error' ? 'ring-4 ring-red-500' :
                        'ring-4 ring-yellow-500'
                      }`}>
                        <div className="text-center">
                          {scanResult.status === 'checking' && (
                            <div className="text-yellow-400 text-lg font-bold">Verificando...</div>
                          )}
                          {scanResult.status === 'success' && (
                            <div className="text-emerald-400 text-lg font-bold">
                              ✓ Ticket #{scanResult.ticketId} confirmado
                            </div>
                          )}
                          {scanResult.status === 'error' && (
                            <div className="text-red-400 text-lg font-bold">
                              ✗ Error en ticket #{scanResult.ticketId}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="absolute top-3 left-3 flex items-center gap-2 bg-black/60 rounded-full px-3 py-1.5">
                      <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                      <span className="text-white text-xs">Escaneando...</span>
                    </div>
                  </>
                )}
              </div>

              {cameraActive && (
                <button
                  onClick={stopCamera}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 rounded-lg transition-colors"
                >
                  Detener cámara
                </button>
              )}

              <div className="mt-4 bg-[#0e0e1a] border border-[#2a2a3e] rounded-lg p-3">
                <p className="text-gray-400 text-xs">
                  <span className="text-emerald-400 font-semibold">Consejo:</span> Asegúrate de que el código QR esté bien iluminado y centrado en la cámara. La cámara se reiniciará automáticamente después de cada confirmación.
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {tab === 'quick' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-[#1e1e2e] border border-[#2a2a3e] rounded-xl p-6 max-w-md"
          >
            <h2 className="text-lg font-semibold text-white mb-3">Ingresar ID del ticket</h2>
            <p className="text-gray-400 text-sm mb-4">
              Escanea el código QR del ticket o ingresa manualmente el número de ticket.
            </p>
            <div className="flex gap-3">
              <input
                type="number"
                value={ticketId}
                onChange={e => setTicketId(e.target.value)}
                placeholder="Ej: 42"
                className="flex-1 bg-[#0e0e1a] border border-[#2a2a3e] rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
                onKeyDown={e => e.key === 'Enter' && handleQuickCheckin()}
              />
              <button
                onClick={handleQuickCheckin}
                disabled={!ticketId.trim() || checkingIn === 'quick'}
                className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold px-6 py-2.5 rounded-lg transition-colors"
              >
                {checkingIn === 'quick' ? '...' : 'Check-in'}
              </button>
            </div>
          </motion.div>
        )}

        {tab === 'user' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="flex gap-3 mb-6">
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="Nombre de usuario"
                className="flex-1 max-w-md bg-[#1e1e2e] border border-[#2a2a3e] rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
                onKeyDown={e => e.key === 'Enter' && handleSearchUser()}
              />
              <button
                onClick={handleSearchUser}
                disabled={!username.trim() || loading}
                className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold px-6 py-2.5 rounded-lg transition-colors"
              >
                {loading ? 'Buscando...' : 'Buscar'}
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {tickets.map(t => ticketCard(t, 'user'))}
            </div>
          </motion.div>
        )}

        {tab === 'showtime' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <select
              value={selectedShowtime}
              onChange={handleShowtimeSelect}
              className="w-full max-w-md bg-[#1e1e2e] border border-[#2a2a3e] rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500 mb-6"
            >
              <option value="">Seleccionar función</option>
              {showtimes.map(s => (
                <option key={s.id} value={s.id}>
                  {s.movieTitle} - {new Date(s.startTime).toLocaleDateString('es-ES', {
                    weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                  })}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {showtimeTickets.map(t => ticketCard(t, 'showtime'))}
            </div>
            {showtimeTickets.length > 0 && (
              <div className="mt-4 text-gray-400 text-sm">
                {showtimeTickets.filter(t => t.checkedIn).length} de {showtimeTickets.length} confirmados
              </div>
            )}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
