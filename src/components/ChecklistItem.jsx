import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Clock,
  HelpCircle,
  Info,
  Loader2,
  Target,
  Trash2,
  User,
  X,
  XCircle,
} from 'lucide-react';
import { eliminarFoto, guardarFoto, obtenerFotos } from '../utils/storage';

const ESTADOS_CONFIG = [
  {
    id: 'pendiente',
    label: 'Pendiente',
    icon: HelpCircle,
    activeClass: 'bg-slate-600 text-white border-slate-400',
    idleClass: 'bg-unnoba-bg/70 text-slate-300 border-slate-700 hover:border-slate-500',
  },
  {
    id: 'en_revision',
    label: 'En revisión',
    icon: Clock,
    activeClass: 'bg-amber-500/25 text-amber-200 border-amber-400',
    idleClass: 'bg-unnoba-bg/70 text-slate-300 border-slate-700 hover:border-amber-500/50',
  },
  {
    id: 'cumple',
    label: 'Cumple',
    icon: CheckCircle2,
    activeClass: 'bg-emerald-500/25 text-emerald-200 border-emerald-400',
    idleClass: 'bg-unnoba-bg/70 text-slate-300 border-slate-700 hover:border-emerald-500/50',
  },
  {
    id: 'no_cumple',
    label: 'No cumple',
    icon: XCircle,
    activeClass: 'bg-rose-500/25 text-rose-200 border-rose-400',
    idleClass: 'bg-unnoba-bg/70 text-slate-300 border-slate-700 hover:border-rose-500/50',
  },
];

const CRITICIDAD_STYLES = {
  critica: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
  alta: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  media: 'bg-slate-600/40 text-slate-200 border-slate-500/40',
};

const CRITICIDAD_LABELS = {
  critica: 'Crítica',
  alta: 'Alta',
  media: 'Media',
};

const BORDER_POR_ESTADO = {
  pendiente: 'border-slate-700/70',
  en_revision: 'border-amber-500/40',
  cumple: 'border-emerald-500/40',
  no_cumple: 'border-rose-500/50',
};

export default function ChecklistItem({
  item,
  seccionNombre,
  registro,
  onUpdateItem,
  tieneGuia,
  onAbrirGuia,
}) {
  const [fotos, setFotos] = useState([]);
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const [errorFoto, setErrorFoto] = useState('');
  const [fotoActiva, setFotoActiva] = useState(null);
  const photoInputRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    obtenerFotos(item.id)
      .then((lista) => {
        if (mounted) setFotos(lista);
      })
      .catch(() => {
        // Silencioso si IndexedDB no está disponible
      });
    return () => {
      mounted = false;
    };
  }, [item.id]);

  const esAddendum = (item.fuente || '').toLowerCase().includes('addendum');

  const handleAgregarFoto = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setErrorFoto('');
    setSubiendoFoto(true);
    try {
      const nueva = await guardarFoto(item.id, file, {
        comprimir: true,
        maxWidth: 800,
        quality: 0.75,
      });
      setFotos((prev) => [...prev, nueva]);
    } catch (error) {
      setErrorFoto(error.message || 'No se pudo guardar la foto.');
    } finally {
      setSubiendoFoto(false);
    }
  };

  const handleEliminarFoto = async (fotoId) => {
    setErrorFoto('');
    try {
      await eliminarFoto(fotoId);
      setFotos((prev) => prev.filter((f) => f.fotoId !== fotoId));
      if (fotoActiva?.fotoId === fotoId) {
        setFotoActiva(null);
      }
    } catch (error) {
      setErrorFoto(error.message || 'No se pudo eliminar la foto.');
    }
  };

  return (
    <article
      className={`bg-unnoba-card border ${
        BORDER_POR_ESTADO[registro.estado] || 'border-slate-700/70'
      } rounded-2xl p-4 sm:p-5 shadow-md transition-colors`}
    >
      {/* Encabezado: ID, código de regla y badges */}
      <div className="flex flex-wrap items-center gap-2 mb-2.5">
        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-unnoba-navy text-unnoba-text border border-slate-600">
          {item.id}
        </span>

        <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-800 text-slate-200 border border-slate-600/70">
          {item.regla}
        </span>

        {/* Badge de fuente (Addendum FSAEB destacado en celeste) */}
        <span
          className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
            esAddendum
              ? 'bg-unnoba-sky/20 text-unnoba-sky border-unnoba-sky/50'
              : 'bg-slate-700/60 text-slate-300 border-slate-600'
          }`}
        >
          {item.fuente}
        </span>

        {/* Badge de criticidad */}
        <span
          className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
            CRITICIDAD_STYLES[item.criticidad] || CRITICIDAD_STYLES.media
          }`}
        >
          {CRITICIDAD_LABELS[item.criticidad] || item.criticidad}
        </span>

        {/* Badge de área */}
        {item.area && (
          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-unnoba-bg text-slate-300 border border-slate-700">
            {item.area}
          </span>
        )}

        <div className="ml-auto flex items-center gap-2">
          {seccionNombre && (
            <span className="text-[11px] text-slate-400 hidden sm:inline">
              {seccionNombre}
            </span>
          )}

          {tieneGuia && onAbrirGuia && (
            <button
              type="button"
              onClick={() => onAbrirGuia(item)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-unnoba-navy/90 hover:bg-unnoba-sky/20 text-unnoba-sky border border-unnoba-sky/35 transition-colors shrink-0"
              title="Ver guía visual y explicación técnica de taller"
            >
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span>¿Qué es esto?</span>
            </button>
          )}
        </div>
      </div>

      {/* Título y descripción */}
      <h3 className="text-base sm:text-lg font-bold text-unnoba-text leading-snug">
        {item.titulo}
      </h3>
      <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">{item.descripcion}</p>

      {/* Valor objetivo */}
      {item.valor_objetivo && (
        <div className="mt-3 inline-flex items-start gap-2 px-3 py-1.5 rounded-lg bg-unnoba-navy/80 border border-unnoba-sky/30 text-xs sm:text-sm">
          <Target className="w-4 h-4 text-unnoba-sky shrink-0 mt-0.5" />
          <div>
            <span className="text-slate-400 font-medium mr-1.5">Valor objetivo:</span>
            <span className="font-semibold text-unnoba-sky">{item.valor_objetivo}</span>
          </div>
        </div>
      )}

      {/* Alerta especial si existe */}
      {item.alerta_especial && (
        <div className="mt-3 flex items-start gap-2.5 p-3 rounded-xl bg-amber-500/10 border border-amber-400/40 text-xs sm:text-sm text-amber-200">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">{item.alerta_especial}</p>
        </div>
      )}

      {/* Controles interactivos */}
      <div className="mt-4 pt-4 border-t border-slate-700/70 space-y-3.5">
        {/* Selector de estado con colores claros */}
        <div>
          <span className="block text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1.5">
            Estado de verificación
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {ESTADOS_CONFIG.map(({ id, label, icon: Icon, activeClass, idleClass }) => {
              const activo = registro.estado === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onUpdateItem(item.id, { estado: id })}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all ${
                    activo ? activeClass : idleClass
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Responsable + Notas */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label
              htmlFor={`resp-${item.id}`}
              className="block text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1"
            >
              Responsable
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id={`resp-${item.id}`}
                type="text"
                value={registro.responsable}
                onChange={(e) => onUpdateItem(item.id, { responsable: e.target.value })}
                placeholder="Ej. Juan / Chasis"
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-unnoba-bg border border-slate-700 focus:border-unnoba-sky focus:outline-none text-sm text-unnoba-text placeholder:text-slate-500"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor={`notas-${item.id}`}
              className="block text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1"
            >
              Notas de taller
            </label>
            <textarea
              id={`notas-${item.id}`}
              rows={2}
              value={registro.notas}
              onChange={(e) => onUpdateItem(item.id, { notas: e.target.value })}
              placeholder="Mediciones, observaciones, repuestos faltantes..."
              className="w-full px-3 py-2 rounded-xl bg-unnoba-bg border border-slate-700 focus:border-unnoba-sky focus:outline-none text-sm text-unnoba-text placeholder:text-slate-500 resize-y"
            />
          </div>
        </div>

        {/* Fotos locales (IndexedDB, máx. 800px) */}
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              disabled={subiendoFoto}
              onClick={() => photoInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-unnoba-navy hover:bg-unnoba-navy/80 text-unnoba-sky border border-unnoba-sky/40 transition-colors disabled:opacity-60"
            >
              {subiendoFoto ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Camera className="w-4 h-4" />
              )}
              <span>
                {subiendoFoto ? 'Comprimiendo foto...' : 'Adjuntar foto de taller'}
              </span>
              {fotos.length > 0 && (
                <span className="ml-1 px-1.5 py-0.5 text-[11px] rounded-full bg-unnoba-sky/20 text-unnoba-sky">
                  {fotos.length}
                </span>
              )}
            </button>

            <span className="text-[11px] text-slate-400">
              Guardado offline en IndexedDB (máx. 800px)
            </span>

            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              onChange={handleAgregarFoto}
              className="hidden"
              aria-label={`Adjuntar foto para ${item.id}`}
            />
          </div>

          {errorFoto && (
            <p className="text-xs text-rose-300 bg-rose-950/50 border border-rose-500/30 rounded-lg px-3 py-1.5">
              {errorFoto}
            </p>
          )}

          {fotos.length > 0 && (
            <div className="flex flex-wrap gap-2.5 pt-1">
              {fotos.map((foto) => (
                <div
                  key={foto.fotoId}
                  className="relative group w-20 h-20 rounded-xl overflow-hidden border border-slate-600 bg-unnoba-bg"
                >
                  <button
                    type="button"
                    onClick={() => setFotoActiva(foto)}
                    className="w-full h-full block focus:outline-none"
                    title="Ver foto en tamaño completo"
                  >
                    <img
                      src={foto.dataUrl}
                      alt={foto.nombre || `Foto ${item.id}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEliminarFoto(foto.fotoId)}
                    title="Eliminar foto"
                    aria-label="Eliminar foto"
                    className="absolute top-1 right-1 p-1 rounded-md bg-slate-900/85 text-rose-400 hover:text-rose-200 hover:bg-rose-600/80 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal lightbox para ver foto completa */}
      {fotoActiva && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setFotoActiva(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-3xl w-full bg-unnoba-card border border-slate-700 rounded-2xl overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3 bg-unnoba-navy border-b border-slate-700">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-unnoba-text truncate">
                  {item.id} — {fotoActiva.nombre}
                </p>
                <p className="text-[11px] text-slate-400">
                  {new Date(fotoActiva.fecha).toLocaleString('es-AR')}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleEliminarFoto(fotoActiva.fotoId)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Eliminar
                </button>
                <button
                  type="button"
                  onClick={() => setFotoActiva(null)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
                  aria-label="Cerrar vista de foto"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-3 bg-unnoba-bg flex items-center justify-center max-h-[75vh] overflow-auto">
              <img
                src={fotoActiva.dataUrl}
                alt={fotoActiva.nombre || `Foto ${item.id}`}
                className="max-w-full max-h-[70vh] rounded-lg object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
