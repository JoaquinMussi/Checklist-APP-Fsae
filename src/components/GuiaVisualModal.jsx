import React, { useEffect } from 'react';
import {
  BookOpen,
  ExternalLink,
  HelpCircle,
  Wifi,
  Wrench,
  X,
} from 'lucide-react';

export default function GuiaVisualModal({ item, guia, onClose }) {
  useEffect(() => {
    if (!item || !guia) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [item, guia, onClose]);

  if (!item || !guia) return null;

  const googleImagesUrl = `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(
    guia.busqueda_imagenes || guia.termino || item.titulo
  )}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="guia-visual-titulo"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] bg-unnoba-card border border-unnoba-sky/30 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Cabecera */}
        <div className="px-5 py-4 bg-unnoba-navy border-b border-unnoba-sky/20 flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-extrabold px-2.5 py-0.5 rounded-md bg-unnoba-bg text-unnoba-sky border border-unnoba-sky/40">
                {item.id}
              </span>
              <span className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-md bg-slate-800 text-slate-200 border border-slate-600/80">
                {item.regla}
              </span>
            </div>
            <h2
              id="guia-visual-titulo"
              className="text-lg sm:text-xl font-bold text-unnoba-text leading-snug"
            >
              {guia.termino}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar guía visual"
            className="p-1.5 rounded-lg bg-unnoba-bg/70 hover:bg-slate-700 text-slate-300 hover:text-unnoba-text border border-slate-700 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contenido scrolleable */}
        <div className="p-5 overflow-y-auto space-y-4">
          {/* Imagen local si existe */}
          {guia.imagen_local && (
            <div className="rounded-xl overflow-hidden border border-slate-700 bg-unnoba-bg">
              <img
                src={guia.imagen_local}
                alt={guia.termino}
                className="w-full max-h-64 object-contain mx-auto"
              />
            </div>
          )}

          {/* ¿Qué es esta parte? */}
          <section className="bg-unnoba-bg/75 border border-slate-700/70 rounded-xl p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-unnoba-sky">
              <HelpCircle className="w-4 h-4 shrink-0" />
              <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider">
                ¿Qué es esta parte?
              </h3>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">{guia.que_es}</p>
          </section>

          {/* ¿Cómo se verifica en el taller? */}
          <section className="bg-unnoba-bg/75 border border-slate-700/70 rounded-xl p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-emerald-400">
              <Wrench className="w-4 h-4 shrink-0" />
              <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider">
                ¿Cómo se verifica en el taller?
              </h3>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">{guia.como_verificar}</p>
          </section>

          {/* Botón Google Imágenes + aviso de conexión */}
          <div className="pt-1 space-y-2">
            <a
              href={googleImagesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold bg-unnoba-sky hover:bg-sky-300 text-unnoba-navy transition-colors shadow-md"
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Ver fotos de referencia en Google Imágenes</span>
              <ExternalLink className="w-4 h-4 shrink-0" />
            </a>
            <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
              <Wifi className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span>Abre una pestaña externa · Requiere conexión a internet</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
