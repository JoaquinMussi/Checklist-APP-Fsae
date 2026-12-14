import React, { useEffect } from 'react';
import {
  BookOpen,
  ClipboardCheck,
  Download,
  ExternalLink,
  FileCheck2,
  FileText,
  HelpCircle,
  Smartphone,
  Upload,
  Wrench,
  X,
} from 'lucide-react';

export default function AyudaModal({ abierto, onClose }) {
  useEffect(() => {
    if (!abierto) return undefined;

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
  }, [abierto, onClose]);

  if (!abierto) return null;

  const pdfUrl = `${import.meta.env.BASE_URL}guia_uso_checklist_fsaeb_2026.pdf`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ayuda-modal-titulo"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] bg-unnoba-card border border-unnoba-sky/30 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Cabecera */}
        <div className="px-5 py-4 bg-unnoba-navy border-b border-unnoba-sky/20 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-unnoba-bg text-unnoba-sky border border-unnoba-sky/40 shrink-0">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="ayuda-modal-titulo"
                className="text-base sm:text-lg font-bold text-unnoba-text truncate"
              >
                Centro de Ayuda y Guía de Uso
              </h2>
              <p className="text-xs text-slate-300 truncate">
                Checklist FSAE Brasil 2026 — UNNOBA ET Motorsport
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar menú de ayuda"
            className="p-1.5 rounded-lg bg-unnoba-bg/70 hover:bg-slate-700 text-slate-300 hover:text-unnoba-text border border-slate-700 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contenido */}
        <div className="p-5 overflow-y-auto space-y-4">
          {/* Tarjeta destacada del PDF */}
          <section className="bg-unnoba-navy/70 border border-unnoba-sky/40 rounded-xl p-4 space-y-3">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-unnoba-sky/15 text-unnoba-sky shrink-0">
                <FileText className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-bold text-unnoba-text">
                  Guía completa de uso (PDF descargable)
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 mt-0.5 leading-relaxed">
                  Manual paso a paso para todo el equipo: instalación offline en celulares, uso del
                  checklist en taller, validador de entregables, verificador de bulonería y
                  sincronización por archivos JSON.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <a
                href={pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-unnoba-sky hover:bg-sky-300 text-unnoba-navy transition-colors"
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>Abrir guía en PDF</span>
                <ExternalLink className="w-4 h-4 shrink-0" />
              </a>

              <a
                href={pdfUrl}
                download="Guia_Uso_Checklist_FSAEB_2026_UNNOBA.pdf"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-unnoba-bg hover:bg-slate-800 text-unnoba-sky border border-unnoba-sky/40 transition-colors"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>Descargar PDF</span>
              </a>
            </div>
          </section>

          {/* Resumen rápido de funciones */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Resumen rápido de la app
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm">
              <div className="bg-unnoba-bg/75 border border-slate-700/70 rounded-xl p-3.5 space-y-1">
                <div className="flex items-center gap-2 font-semibold text-unnoba-sky">
                  <ClipboardCheck className="w-4 h-4 shrink-0" />
                  <span>Checklist de Taller</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Filtrá por sección, estado, área o criticidad. Usá{' '}
                  <strong className="text-unnoba-text">¿Qué es esto?</strong> para ver qué revisar
                  y adjuntá fotos locales offline.
                </p>
              </div>

              <div className="bg-unnoba-bg/75 border border-slate-700/70 rounded-xl p-3.5 space-y-1">
                <div className="flex items-center gap-2 font-semibold text-unnoba-sky">
                  <FileCheck2 className="w-4 h-4 shrink-0" />
                  <span>Entregables y Nomenclatura</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Generá nombres exactos sin errores, controlá el límite de peso en MB y cargá
                  fechas límite para recibir alertas.
                </p>
              </div>

              <div className="bg-unnoba-bg/75 border border-slate-700/70 rounded-xl p-3.5 space-y-1">
                <div className="flex items-center gap-2 font-semibold text-unnoba-sky">
                  <Wrench className="w-4 h-4 shrink-0" />
                  <span>Verificador de Bulonería</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Comprobá grado, cabeza, filetes sobresaliendo y seguro positivo en 4 pasos para
                  saber al instante si es APTO o NO APTO.
                </p>
              </div>

              <div className="bg-unnoba-bg/75 border border-slate-700/70 rounded-xl p-3.5 space-y-1">
                <div className="flex items-center gap-2 font-semibold text-unnoba-sky">
                  <Upload className="w-4 h-4 shrink-0" />
                  <span>Respaldo y Equipo (.json)</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Todo se guarda localmente en tu dispositivo. Usá{' '}
                  <strong className="text-unnoba-text">Exportar</strong> e{' '}
                  <strong className="text-unnoba-text">Importar</strong> para compartir avances.
                </p>
              </div>
            </div>
          </section>

          {/* Tip instalación offline */}
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-unnoba-bg/60 border border-slate-700/60 text-xs text-slate-300">
            <Smartphone className="w-4 h-4 text-unnoba-sky shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong className="text-unnoba-text">Uso 100% offline en taller:</strong> desde el
              navegador del celular (Chrome/Edge o Safari) tocá{' '}
              <span className="text-unnoba-sky font-medium">
                Instalar app / Agregar a pantalla de inicio
              </span>{' '}
              para usarla sin señal de internet, incluso con esta guía PDF incluida.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
