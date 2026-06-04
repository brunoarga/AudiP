import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const FAQ_DATA = [
  {
    q: '¿Cómo compro entradas?',
    a: 'Elegí el evento que te interese, seleccioná la función y horario, elegí tus asientos del mapa interactivo y completá el pago con tarjeta de crédito, débito o transferencia. Recibirás las entradas por email al confirmar.'
  },
  {
    q: '¿Puedo cambiar o devolver mis entradas?',
    a: 'Las entradas pueden cambiarse hasta 24 horas antes del evento sin costo adicional. Las devoluciones se aceptan hasta 48 horas antes, con reintegro del 80% del valor. Después de esos plazos no se realizan cambios ni devoluciones.'
  },
  {
    q: '¿Qué métodos de pago aceptan?',
    a: 'Aceptamos tarjetas de crédito y débito (Visa, Mastercard, Naranja, Cabal), transferencia bancaria (CBU/Alias) y billeteras virtuales (Mercado Pago, CVU). El pago en efectivo solo está disponible en taquilla.'
  },
  {
    q: '¿Hay acceso para personas con discapacidad?',
    a: 'Sí, nuestro auditorio cuenta con rampas de acceso, butacas reservadas para sillas de ruedas, bucle de inducción magnetica y asistentes auditivos. Contactanos con anticipación para coordinar tu visita.'
  },
  {
    q: '¿Puedo comprar en la taquilla el día del evento?',
    a: 'Sí, la taquilla abre 2 horas antes del primer funciones del día. Sin embargo, te recomendamos comprar online para garantizar tu lugar, ya que algunos eventos se agotan.'
  },
  {
    q: '¿Cuál es la capacidad del auditorio?',
    a: 'El Auditorio Polivalente tiene una capacidad total de 1.200 personas distribuidas en platea alta, platea baja y palcos. Cada zona tiene accesos independientes y servicios propios.'
  },
  {
    q: '¿Hay estacionamiento?',
    a: 'Contamos con un parking subterráneo con capacidad para 300 vehículos. El valor es de $2.500 por evento. También hay colectivos de línea que paran a cuadra del edificio.'
  },
  {
    q: '¿Puedo retirar las entradas en la taquilla?',
    a: 'Sí, podés retirar tus entradas compradas online en la taquilla presentando el código de confirmación que recibiste por email. La taquilla abre 2 horas antes de cada función.'
  }
];

export default function Faq() {
  const [open, setOpen] = useState(null);

  const toggle = (i) => setOpen(open === i ? null : i);

  return (
    <section className="relative py-24 overflow-hidden" id="faq">
      <div className="absolute inset-0 bg-gradient-to-b from-black via-zinc-950/80 to-black pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-purple-500/5 rounded-full blur-[150px] pointer-events-none" />

      <div className="relative z-[1] max-w-3xl mx-auto px-6">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="inline-block text-[0.6rem] tracking-[4px] uppercase text-purple-400 font-semibold mb-2 px-3 py-1 border border-purple-500/20 rounded-full bg-purple-500/5">
            Ayuda
          </span>
          <h2 className="text-4xl sm:text-5xl font-black text-white mt-3">
            Preguntas <span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">Frecuentes</span>
          </h2>
        </motion.div>

        <div className="space-y-2">
          {FAQ_DATA.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.04, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              <button
                onClick={() => toggle(i)}
                className={`w-full text-left p-4 rounded-xl border transition-all duration-300 ${
                  open === i
                    ? 'bg-zinc-900/80 border-cyan-500/20 shadow-[0_0_30px_rgba(0,212,255,0.05)]'
                    : 'bg-zinc-900/30 border-white/5 hover:bg-zinc-900/50 hover:border-white/10'
                }`}
              >
                <div className="flex items-center justify-between gap-4">
                  <span className={`text-sm font-semibold transition-colors duration-300 ${
                    open === i ? 'text-cyan-400' : 'text-white/80'
                  }`}>
                    {item.q}
                  </span>
                  <motion.span
                    animate={{ rotate: open === i ? 180 : 0 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    className="shrink-0"
                  >
                    <svg className={`w-4 h-4 transition-colors duration-300 ${open === i ? 'text-cyan-400' : 'text-white/30'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </motion.span>
                </div>

                <AnimatePresence initial={false}>
                  {open === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="mt-3 text-xs text-white/40 leading-relaxed border-t border-white/5 pt-3">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
