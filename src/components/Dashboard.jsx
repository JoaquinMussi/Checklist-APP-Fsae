import React, { useMemo } from 'react';
import {
  Car,
  CheckCircle2,
  ChevronRight,
  Clock,
  HelpCircle,
  Trophy,
  XCircle,
} from 'lucide-react';
import { obtenerProgresoItem } from '../utils/storage';

const VEHICULO_LABELS = [
  { key: 'equipo', label: 'Equipo' },
  { key: 'categoria', label: 'Categoría' },
  { key: 'motor', label: 'Motor' },
  { key: 'ecu', label: 'ECU / Acelerador' },
  { key: 'combustible', label: 'Combustible' },
  { key: 'chasis', label: 'Chasis' },
  { key: 'atenuador', label: 'Atenuador (IA)' },
];

export default function Dashboard({ reglasData, progreso, onSelectSeccion }) {
  const { metadata, secciones } = reglasData;

  const stats = useMemo(() => {
    const global = {
      total: 0,
      cumple: 0,
      en_revision: 0,
      no_cumple: 0,
      pendiente: 0,
    };

    const porSeccion = (secciones ?? []).map((sec) => {
      const counts = {
        id: sec.id,
        nombre: sec.nombre,
        total: sec.items?.length ?? 0,
        cumple: 0,
        en_revision: 0,
        no_cumple: 0,
        pendiente: 0,
      };

      for (const item of sec.items ?? []) {
        const reg = obtenerProgresoItem(item.id, progreso);
        const estado = reg.estado;
        counts[estado] = (counts[estado] ?? 0) + 1;
        global[estado] = (global[estado] ?? 0) + 1;
        global.total += 1;
      }

      counts.porcentaje =
        counts.total > 0 ? Math.round((counts.cumple / counts.total) * 100) : 0;

      return counts;
    });

    const porcentajeGlobal =
      global.total > 0 ? Math.round((global.cumple / global.total) * 100) : 0;

    return { global, porcentajeGlobal, porSeccion };
  }, [secciones, progreso]);

  const { global, porcentajeGlobal, porSeccion } = stats;
  const pctCumple = global.total ? (global.cumple / global.total) * 100 : 0;
  const pctRevision = global.total ? (global.en_revision / global.total) * 100 : 0;
  const pctNoCumple = global.total ? (global.no_cumple / global.total) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Tarjeta de progreso global */}
      <section className="bg-unnoba-card border border-slate-700/70 rounded-2xl p-5 sm:p-6 shadow-md">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-unnoba-sky">
              Avance de Inspección Técnica
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-unnoba-text mt-0.5">
              Progreso Global del Checklist
            </h2>
          </div>
          <div className="text-right">
            <span className="text-3xl sm:text-4xl font-extrabold text-unnoba-sky">
              {porcentajeGlobal}%
            </span>
            <p className="text-xs text-slate-400">
              {global.cumple} de {global.total} ítems cumplidos
            </p>
          </div>
        </div>

        {/* Barra apilada por estado */}
        <div className="w-full h-3.5 bg-unnoba-bg rounded-full overflow-hidden flex border border-slate-700/80 mb-5">
          {pctCumple > 0 && (
            <div
              className="bg-emerald-500 transition-all duration-300"
              style={{ width: `${pctCumple}%` }}
              title={`Cumple: ${global.cumple}`}
            />
          )}
          {pctRevision > 0 && (
            <div
              className="bg-amber-400 transition-all duration-300"
              style={{ width: `${pctRevision}%` }}
              title={`En revisión: ${global.en_revision}`}
            />
          )}
          {pctNoCumple > 0 && (
            <div
              className="bg-rose-500 transition-all duration-300"
              style={{ width: `${pctNoCumple}%` }}
              title={`No cumple: ${global.no_cumple}`}
            />
          )}
        </div>

        {/* Contadores por estado */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3.5 flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
            <div>
              <p className="text-xs text-emerald-200/80 font-medium">Cumple</p>
              <p className="text-2xl font-bold text-emerald-300">{global.cumple}</p>
            </div>
          </div>

          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3.5 flex items-center gap-3">
            <Clock className="w-6 h-6 text-amber-400 shrink-0" />
            <div>
              <p className="text-xs text-amber-200/80 font-medium">En revisión</p>
              <p className="text-2xl font-bold text-amber-300">{global.en_revision}</p>
            </div>
          </div>

          <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3.5 flex items-center gap-3">
            <XCircle className="w-6 h-6 text-rose-400 shrink-0" />
            <div>
              <p className="text-xs text-rose-200/80 font-medium">No cumple</p>
              <p className="text-2xl font-bold text-rose-300">{global.no_cumple}</p>
            </div>
          </div>

          <div className="bg-slate-700/40 border border-slate-600/50 rounded-xl p-3.5 flex items-center gap-3">
            <HelpCircle className="w-6 h-6 text-slate-400 shrink-0" />
            <div>
              <p className="text-xs text-slate-300 font-medium">Pendiente</p>
              <p className="text-2xl font-bold text-slate-200">{global.pendiente}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Progreso por sección (navega al Checklist filtrado) */}
      <section className="bg-unnoba-card border border-slate-700/70 rounded-2xl p-5 sm:p-6 shadow-md">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-lg font-bold text-unnoba-text">Progreso por Sección</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Tocá una sección para abrir el checklist filtrado directamente.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {porSeccion.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => onSelectSeccion(sec.id)}
              className="group text-left bg-unnoba-bg/75 hover:bg-unnoba-navy/80 border border-slate-700/70 hover:border-unnoba-sky/50 rounded-xl p-4 transition-all"
            >
              <div className="flex items-start justify-between gap-2 mb-2.5">
                <span className="text-sm font-semibold text-unnoba-text group-hover:text-unnoba-sky transition-colors leading-snug">
                  {sec.nombre}
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  <span className="text-sm font-bold text-unnoba-sky">{sec.porcentaje}%</span>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-unnoba-sky group-hover:translate-x-0.5 transition-all" />
                </div>
              </div>

              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden mb-2.5">
                <div
                  className="h-full bg-unnoba-sky rounded-full transition-all duration-300"
                  style={{ width: `${sec.porcentaje}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                <span>
                  {sec.cumple}/{sec.total} cumplidos
                </span>
                <div className="flex items-center gap-2">
                  {sec.en_revision > 0 && (
                    <span className="text-amber-300">{sec.en_revision} rev.</span>
                  )}
                  {sec.no_cumple > 0 && (
                    <span className="text-rose-400 font-semibold">
                      {sec.no_cumple} no cumple
                    </span>
                  )}
                  {sec.pendiente > 0 && <span>{sec.pendiente} pend.</span>}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Ficha técnica del vehículo + Tabla de puntajes FSAEB 2026 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Ficha técnica compacta */}
        <section className="bg-unnoba-card border border-slate-700/70 rounded-2xl p-5 sm:p-6 shadow-md">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="p-2 rounded-lg bg-unnoba-navy text-unnoba-sky border border-unnoba-sky/30">
              <Car className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-unnoba-text">Ficha Técnica del Vehículo</h2>
              <p className="text-xs text-slate-400">{metadata?.competencia}</p>
            </div>
          </div>

          <dl className="divide-y divide-slate-700/60 text-sm">
            {VEHICULO_LABELS.map(({ key, label }) => (
              <div
                key={key}
                className="py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
              >
                <dt className="text-xs uppercase tracking-wide text-slate-400 font-medium">
                  {label}
                </dt>
                <dd className="text-unnoba-text font-medium sm:text-right">
                  {metadata?.vehiculo?.[key] || '—'}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-4 pt-3 border-t border-slate-700/60 space-y-1 text-xs text-slate-400">
            <p>
              <span className="text-slate-300 font-semibold">Reglamento:</span>{' '}
              {metadata?.reglas_base}
            </p>
            <p>
              <span className="text-slate-300 font-semibold">Idioma oficial:</span>{' '}
              {metadata?.idioma_oficial}
            </p>
          </div>
        </section>

        {/* Tabla de puntajes FSAEB 2026 */}
        <section className="bg-unnoba-card border border-slate-700/70 rounded-2xl p-5 sm:p-6 shadow-md flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-unnoba-navy text-unnoba-sky border border-unnoba-sky/30">
                <Trophy className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-unnoba-text">Puntajes FSAEB 2026</h2>
                <p className="text-xs text-slate-400">Distribución oficial sobre 1000 pts</p>
              </div>
            </div>
            <span className="text-sm font-bold px-3 py-1 rounded-full bg-unnoba-navy text-unnoba-sky border border-unnoba-sky/30">
              {metadata?.puntajes?.total ?? 1000} pts
            </span>
          </div>

          <div className="space-y-4 flex-1">
            {/* Estáticos */}
            <div className="bg-unnoba-bg/70 border border-slate-700/60 rounded-xl overflow-hidden">
              <div className="px-4 py-2.5 bg-unnoba-navy/80 border-b border-slate-700/60 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-unnoba-sky">
                  Eventos Estáticos
                </span>
                <span className="text-xs font-bold text-unnoba-text">
                  {metadata?.puntajes?.estaticos_total ?? 385} pts
                </span>
              </div>
              <table className="w-full text-sm">
                <tbody className="divide-y divide-slate-800">
                  {(metadata?.puntajes?.estaticos ?? []).map((ev) => (
                    <tr key={ev.evento}>
                      <td className="px-4 py-2.5">
                        <p className="font-semibold text-unnoba-text">{ev.evento}</p>
                        <p className="text-xs text-slate-400">{ev.nota}</p>
                      </td>
                      <td className="px-4 py-2.5 text-right font-bold text-unnoba-sky whitespace-nowrap">
                        {ev.puntos} pts
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Dinámicos */}
            <div className="bg-unnoba-bg/70 border border-slate-700/60 rounded-xl overflow-hidden">
              <div className="px-4 py-2.5 bg-unnoba-navy/80 border-b border-slate-700/60 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-unnoba-sky">
                  Eventos Dinámicos
                </span>
                <span className="text-xs font-bold text-unnoba-text">
                  {metadata?.puntajes?.dinamicos_total ?? 615} pts
                </span>
              </div>
              <table className="w-full text-sm">
                <tbody className="divide-y divide-slate-800">
                  {(metadata?.puntajes?.dinamicos ?? []).map((ev) => (
                    <tr key={ev.evento}>
                      <td className="px-4 py-2.5">
                        <p className="font-semibold text-unnoba-text">{ev.evento}</p>
                        <p className="text-xs text-slate-400">{ev.nota}</p>
                      </td>
                      <td className="px-4 py-2.5 text-right font-bold text-unnoba-sky whitespace-nowrap">
                        {ev.puntos} pts
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
