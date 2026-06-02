import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMovies } from '../api/api';
import { motion } from 'framer-motion';

const MONTHS = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const DAYS = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];

function toLocalDateStr(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export default function AdminCalendar() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [today] = useState(() => new Date());
  const [viewDate, setViewDate] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const navigate = useNavigate();

  useEffect(() => {
    getMovies()
      .then(res => setEvents(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const prevMonth = () => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  const nextMonth = () => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrev = new Date(year, month, 0).getDate();

  const eventsByDate = useMemo(() => {
    const map = {};
    events.forEach(ev => {
      if (!ev.releaseDate) return;
      const d = new Date(ev.releaseDate);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      if (!map[key]) map[key] = [];
      map[key].push(ev);
    });
    return map;
  }, [events]);

  const getEventsForDay = (day) => {
    const key = `${year}-${month}-${day}`;
    return eventsByDate[key] || [];
  };

  const todayStr = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;

  const cells = [];
  for (let i = 0; i < firstDay; i++) {
    cells.push({ day: daysInPrev - firstDay + 1 + i, current: false });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, current: true });
  }
  const remaining = 7 - (cells.length % 7);
  if (remaining < 7) {
    for (let d = 1; d <= remaining; d++) {
      cells.push({ day: d, current: false });
    }
  }

  if (loading) return <div className="min-h-screen bg-black flex items-center justify-center"><div className="w-8 h-8 border-2 border-white/5 border-t-cyan-400 rounded-full animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-black px-6 sm:px-12 py-8">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-xl font-bold text-white mb-1">Calendario de Eventos</h2>
        <p className="text-sm text-white/30 mb-8">Vista mensual de la programación</p>

        <div className="bg-zinc-900/50 border border-white/5 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
            <button onClick={prevMonth} className="p-2 text-white/40 hover:text-white transition-colors">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <h3 className="text-lg font-bold text-white">
              {MONTHS[month]} <span className="text-white/30 font-light">{year}</span>
            </h3>
            <button onClick={nextMonth} className="p-2 text-white/40 hover:text-white transition-colors">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
          </div>

          <div className="grid grid-cols-7">
            {DAYS.map(d => (
              <div key={d} className="px-2 py-3 text-[10px] font-bold uppercase tracking-wider text-white/20 text-center border-b border-white/5">
                {d}
              </div>
            ))}
            {cells.map((cell, i) => {
              const dayEvents = cell.current ? getEventsForDay(cell.day) : [];
              const isToday = cell.current && `${year}-${month}-${cell.day}` === todayStr;
              const dateStr = toLocalDateStr(year, month, cell.day);
              return (
                <div
                  key={i}
                  className={`group relative min-h-[110px] p-2 border-b border-r border-white/5 transition-colors ${
                    cell.current ? 'hover:bg-white/[0.02]' : 'bg-white/[0.015]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-xs font-bold ${
                      isToday ? 'w-6 h-6 rounded-full bg-cyan-500 flex items-center justify-center text-white' :
                      cell.current ? 'text-white/50' : 'text-white/10'
                    }`}>
                      {cell.day}
                    </span>
                    <div className="flex items-center gap-1">
                      {dayEvents.length > 0 && (
                        <span className="text-[9px] text-cyan-400 font-medium">{dayEvents.length}</span>
                      )}
                      {cell.current && (
                        <button
                          onClick={() => navigate(`/movies/new?date=${dateStr}`)}
                          className="opacity-0 group-hover:opacity-100 w-4 h-4 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-[10px] font-bold transition-opacity hover:bg-cyan-500/40"
                          title="Crear evento en esta fecha"
                        >
                          +
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    {dayEvents.slice(0, 3).map(ev => (
                      <button
                        key={ev.id}
                        onClick={() => navigate(`/movies/edit/${ev.id}`)}
                        className="w-full text-left text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-300 truncate hover:bg-cyan-500/20 transition-colors"
                      >
                        {ev.title}
                      </button>
                    ))}
                    {dayEvents.length > 3 && (
                      <p className="text-[9px] text-white/20 text-center">+{dayEvents.length - 3} más</p>
                    )}
                  </div>
                  {cell.current && dayEvents.length === 0 && (
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => navigate(`/movies/new?date=${dateStr}`)}
                        className="text-[10px] text-white/20 hover:text-cyan-400 transition-colors font-medium tracking-wider uppercase"
                      >
                        + Nuevo evento
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
