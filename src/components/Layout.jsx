import React, { useEffect, useRef, useState } from 'react';
import {
  ClipboardCheck,
  Download,
  FileCheck2,
  HelpCircle,
  LayoutDashboard,
  Upload,
  Wifi,
  WifiOff,
  Wrench,
} from 'lucide-react';
import AyudaModal from './AyudaModal';

export const TABS = [
  { id: 'resumen', label: 'Resumen', icon: LayoutDashboard },
  { id: 'checklist', label: 'Checklist', icon: ClipboardCheck },
  { id: 'entregables', label: 'Entregables', icon: FileCheck2 },
  { id: 'buloneria', label: 'Bulonería', icon: Wrench },
];

export default function Layout({
  activeTab,
  onTabChange,
  onExportar,
  onImportar,
  notificacion,
  onCerrarNotificacion,
  children,
}) {
  const fileInputRef = useRef(null);
  const [ayudaAbierta, setAyudaAbierta] = useState(false);
  const [online, setOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file && onImportar) {
      await onImportar(file);
    }
  };

  return (
    <div className="min-h-screen bg-unnoba-bg text-unnoba-text flex flex-col">
      {/* Header institucional */}
      <header className="sticky top-0 z-40 bg-unnoba-navy/95 backdrop-blur border-b border-unnoba-sky/20 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="h-16 flex items-center justify-between gap-3">
            {/* Identidad UNNOBA ET Motorsport */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-unnoba-bg border border-unnoba-sky/40 flex items-center justify-center shrink-0">
                <span className="text-unnoba-sky font-extrabold text-sm tracking-tight">ET</span>
              </div>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-bold tracking-tight text-unnoba-text truncate">
                  Checklist FSAE Brasil 2026
                </h1>
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <span className="truncate font-medium text-unnoba-sky">
                    UNNOBA ET Motorsport
                  </span>
                  <span className="hidden sm:inline text-slate-500">•</span>
                  <span
                    className={`hidden sm:inline-flex items-center gap-1 text-[11px] font-medium px-1.5 py-0.5 rounded ${
                      online
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-amber-500/15 text-amber-300'
                    }`}
                    title={online ? 'Conectado (cache offline listo)' : 'Modo 100% offline activo'}
                  >
                    {online ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                    {online ? 'Online' : 'Offline'}
                  </span>
                </div>
              </div>
            </div>

            {/* Acciones de ayuda y respaldo (.json) */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setAyudaAbierta(true)}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium bg-unnoba-card hover:bg-slate-700 text-unnoba-text border border-slate-600/80 transition-colors"
                title="Abrir menú de ayuda y guía de uso en PDF"
              >
                <HelpCircle className="w-4 h-4 text-unnoba-sky" />
                <span className="hidden sm:inline">Ayuda</span>
              </button>

              <button
                type="button"
                onClick={onExportar}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium bg-unnoba-card hover:bg-slate-700 text-unnoba-text border border-unnoba-sky/30 transition-colors"
                title="Exportar avance a archivo .json"
              >
                <Download className="w-4 h-4 text-unnoba-sky" />
                <span className="hidden sm:inline">Exportar</span>
                <span className="text-[11px] text-slate-400 hidden lg:inline">.json</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium bg-unnoba-sky/15 hover:bg-unnoba-sky/25 text-unnoba-sky border border-unnoba-sky/40 transition-colors"
                title="Importar avance desde archivo .json"
              >
                <Upload className="w-4 h-4" />
                <span className="hidden sm:inline">Importar</span>
                <span className="text-[11px] text-unnoba-sky/75 hidden lg:inline">.json</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
                aria-label="Importar archivo de progreso JSON"
              />
            </div>
          </div>

          {/* Navegación por pestañas — Escritorio (barra superior) */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-1 -mb-px"
          >
            {TABS.map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onTabChange(id)}
                  className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                    isActive
                      ? 'border-unnoba-sky text-unnoba-sky'
                      : 'border-transparent text-slate-300 hover:text-unnoba-text hover:border-slate-500'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Notificación de Exportar / Importar */}
      {notificacion && (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4">
          <div
            role="status"
            className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-sm ${
              notificacion.tipo === 'error'
                ? 'bg-red-950/60 border-red-500/40 text-red-200'
                : 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
            }`}
          >
            <span>{notificacion.mensaje}</span>
            <button
              type="button"
              onClick={onCerrarNotificacion}
              className="text-xs font-semibold opacity-80 hover:opacity-100 shrink-0"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      {/* Contenido principal (con espacio inferior en móvil para la barra fija) */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-8">
        {children}
      </main>

      {/* Navegación por pestañas — Celular (barra fija inferior) */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-unnoba-navy/95 backdrop-blur border-t border-unnoba-sky/20 pb-safe"
      >
        <div className="grid grid-cols-4 h-16">
          {TABS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onTabChange(id)}
                className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                  isActive ? 'text-unnoba-sky' : 'text-slate-400 hover:text-unnoba-text'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.25]' : ''}`} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
      {/* Modal de Ayuda y Guía en PDF */}
      <AyudaModal abierto={ayudaAbierta} onClose={() => setAyudaAbierta(false)} />
    </div>
  );
}
