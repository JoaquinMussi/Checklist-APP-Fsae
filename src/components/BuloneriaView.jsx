import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Minus,
  Plus,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Wrench,
  XCircle,
} from 'lucide-react';

const OPCIONES_GRADO = [
  { id: '8.8', label: 'Métrico Clase 8.8 o superior', valido: true },
  { id: 'sae5', label: 'SAE Grado 5 o superior', valido: true },
  { id: 'anms', label: 'AN / MS (Aeronáutico)', valido: true },
  { id: 'inferior', label: 'Inferior o sin marcar (4.6 / SAE 2 / Sin marca)', valido: false },
];

const OPCIONES_CABEZA = [
  { id: 'hex', label: 'Hexagonal', valido: true },
  { id: 'allen', label: 'Allen (Socket Head Cap)', valido: true },
  { id: 'fresada', label: 'Fresada / Avellanada (Countersunk)', valido: false },
  { id: 'boton', label: 'Botón (Button Head)', valido: false },
  { id: 'redonda', label: 'Redonda / Panhead / Flat', valido: false },
];

const OPCIONES_SEGURO = [
  {
    id: 'castillo',
    label: 'Tuerca castillo + chaveta (BR.5.4.7.1)',
    valido: true,
  },
  {
    id: 'estrella',
    label: 'Arandela estrella (spider washer) + tuerca (BR.5.4.7.1)',
    valido: true,
  },
  {
    id: 'nylon',
    label: 'Tuerca autofrenante de nylon (< 80 °C)',
    valido: true,
    nota: 'Recordatorio: prohibida en zonas ≥ 80 °C (escape, frenos, bloque motor).',
  },
  {
    id: 'wire',
    label: 'Alambre de seguridad (Safety wire)',
    valido: true,
  },
  {
    id: 'prevailing',
    label: 'Tuerca de torque prevaleciente (Prevailing torque)',
    valido: true,
    nota: 'Recordatorio: llevar repuestos sin usar a Inspección Técnica.',
  },
  {
    id: 'jamnut',
    label: 'Contratuerca / Jam nut (BR.5.4.7.2)',
    valido: false,
    reglaError: 'BR.5.4.7.2 — Las contratuercas (Jam nuts) están expresamente prohibidas como seguro positivo en FSAEB.',
  },
  {
    id: 'grower',
    label: 'Arandela Grower / de presión (Lock washer)',
    valido: false,
    reglaError: 'T.8.3.1 — Las arandelas Grower / split lock washers NO son aceptadas como seguro positivo.',
  },
  {
    id: 'loctite',
    label: 'Loctite / trabarroscas químicos',
    valido: false,
    reglaError: 'T.8.3.1 — Los trabarroscas químicos (Loctite) NO cumplen como mecanismo de bloqueo positivo.',
  },
  {
    id: 'ninguno',
    label: 'Ninguno / Sin seguro positivo',
    valido: false,
    reglaError: 'T.8.3 / BR.5.4.7 — Toda fijación crítica exige un sistema de bloqueo positivo habilitado.',
  },
];

export default function BuloneriaView({ buloneria }) {
  const filetesMinimos = buloneria?.filetes_minimos ?? 2;

  const [gradoId, setGradoId] = useState('8.8');
  const [cabezaId, setCabezaId] = useState('hex');
  const [filetes, setFiletes] = useState(2);
  const [seguroId, setSeguroId] = useState('nylon');
  const [zonasAbiertas, setZonasAbiertas] = useState(false);

  const evaluacion = useMemo(() => {
    const grado = OPCIONES_GRADO.find((g) => g.id === gradoId);
    const cabeza = OPCIONES_CABEZA.find((c) => c.id === cabezaId);
    const seguro = OPCIONES_SEGURO.find((s) => s.id === seguroId);
    const filetesNum = Number(filetes);
    const filetesValido = !Number.isNaN(filetesNum) && filetesNum >= filetesMinimos;

    const fallas = [];

    if (!grado?.valido) {
      fallas.push({
        paso: 'Paso 1 — Grado del bulón',
        detalle:
          'T.8.2.1 — Toda bulonería crítica debe ser Métrico Clase 8.8+, SAE Grado 5+ o AN/MS con marcado visible en la cabeza.',
      });
    }

    if (!cabeza?.valido) {
      fallas.push({
        paso: 'Paso 2 — Tipo de cabeza',
        detalle:
          'T.8.2.2 — Solo se permiten cabezas Hexagonal o Allen (Socket Head Cap). Están prohibidas fresadas, botón y redondas.',
      });
    }

    if (!filetesValido) {
      fallas.push({
        paso: 'Paso 3 — Filetes sobresaliendo',
        detalle: `T.8.2.3 — Deben sobresalir al menos ${filetesMinimos} filetes completos de rosca más allá de la cara de la tuerca (actual: ${
          Number.isNaN(filetesNum) ? 0 : filetesNum
        }).`,
      });
    }

    if (!seguro?.valido) {
      fallas.push({
        paso: 'Paso 4 — Seguro positivo',
        detalle:
          seguro?.reglaError ||
          'T.8.3 / BR.5.4.7 — Requiere un sistema de bloqueo positivo habilitado.',
      });
    }

    return {
      apto: fallas.length === 0,
      fallas,
      notaSeguro: seguro?.nota || null,
    };
  }, [gradoId, cabezaId, filetes, seguroId, filetesMinimos]);

  const reiniciar = () => {
    setGradoId('8.8');
    setCabezaId('hex');
    setFiletes(filetesMinimos);
    setSeguroId('nylon');
  };

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <section className="bg-unnoba-card border border-slate-700/70 rounded-2xl p-5 shadow-md flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-unnoba-navy text-unnoba-sky border border-unnoba-sky/30">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-unnoba-text">
              Verificador Rápido de Bulonería Crítica
            </h2>
            <p className="text-xs text-slate-400">
              Reglas aplicables:{' '}
              <span className="font-mono text-unnoba-sky font-semibold">
                {buloneria?.reglas || 'T.8.2–T.8.3 / BR.5.4.7'}
              </span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={reiniciar}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-unnoba-bg hover:bg-slate-800 text-slate-300 border border-slate-700 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reiniciar
        </button>
      </section>

      {/* Resultado inmediato grande APTO / NO APTO */}
      <section
        role="status"
        className={`rounded-2xl p-5 sm:p-6 border-2 shadow-lg transition-colors ${
          evaluacion.apto
            ? 'bg-emerald-500/15 border-emerald-400 text-emerald-100'
            : 'bg-rose-500/15 border-rose-500 text-rose-100'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${
              evaluacion.apto
                ? 'bg-emerald-500/25 text-emerald-300'
                : 'bg-rose-500/25 text-rose-300'
            }`}
          >
            {evaluacion.apto ? (
              <ShieldCheck className="w-9 h-9" />
            ) : (
              <ShieldAlert className="w-9 h-9" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`text-3xl sm:text-4xl font-black tracking-tight ${
                  evaluacion.apto ? 'text-emerald-300' : 'text-rose-300'
                }`}
              >
                {evaluacion.apto ? 'APTO' : 'NO APTO'}
              </span>
              <span
                className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                  evaluacion.apto
                    ? 'bg-emerald-500/25 text-emerald-200'
                    : 'bg-rose-500/25 text-rose-200'
                }`}
              >
                {evaluacion.apto
                  ? 'Cumple T.8.2–T.8.3 y BR.5.4.7'
                  : `${evaluacion.fallas.length} incumplimiento${
                      evaluacion.fallas.length === 1 ? '' : 's'
                    }`}
              </span>
            </div>

            {evaluacion.apto ? (
              <div className="mt-1.5 space-y-1">
                <p className="text-sm text-emerald-100/90">
                  La fijación cumple con los 4 criterios de bulonería crítica para Inspección Técnica.
                </p>
                {evaluacion.notaSeguro && (
                  <p className="text-xs text-amber-200 bg-amber-500/15 border border-amber-400/40 rounded-lg px-3 py-1.5 inline-block mt-1">
                    {evaluacion.notaSeguro}
                  </p>
                )}
              </div>
            ) : (
              <ul className="mt-3 space-y-2">
                {evaluacion.fallas.map((falla) => (
                  <li
                    key={falla.paso}
                    className="bg-unnoba-bg/75 border border-rose-500/40 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm"
                  >
                    <span className="font-bold text-rose-300 block">{falla.paso}</span>
                    <span className="text-rose-100/90">{falla.detalle}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* Los 4 pasos interactivos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Paso 1: Grado del bulón */}
        <section className="bg-unnoba-card border border-slate-700/70 rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-unnoba-text">
              1. Grado del bulón
            </h3>
            <span className="font-mono text-[11px] text-unnoba-sky">T.8.2.1</span>
          </div>
          <div className="space-y-2">
            {OPCIONES_GRADO.map((op) => {
              const selected = gradoId === op.id;
              return (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => setGradoId(op.id)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium flex items-center justify-between gap-2 transition-all ${
                    selected
                      ? op.valido
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                        : 'bg-rose-500/20 border-rose-400 text-rose-100'
                      : 'bg-unnoba-bg/70 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <span>{op.label}</span>
                  {selected &&
                    (op.valido ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    ))}
                </button>
              );
            })}
          </div>
        </section>

        {/* Paso 2: Tipo de cabeza */}
        <section className="bg-unnoba-card border border-slate-700/70 rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-unnoba-text">
              2. Tipo de cabeza
            </h3>
            <span className="font-mono text-[11px] text-unnoba-sky">T.8.2.2</span>
          </div>
          <div className="space-y-2">
            {OPCIONES_CABEZA.map((op) => {
              const selected = cabezaId === op.id;
              return (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => setCabezaId(op.id)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium flex items-center justify-between gap-2 transition-all ${
                    selected
                      ? op.valido
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                        : 'bg-rose-500/20 border-rose-400 text-rose-100'
                      : 'bg-unnoba-bg/70 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <span>{op.label}</span>
                  {selected &&
                    (op.valido ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    ))}
                </button>
              );
            })}
          </div>
        </section>

        {/* Paso 3: Filetes sobresaliendo de la tuerca */}
        <section className="bg-unnoba-card border border-slate-700/70 rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-unnoba-text">
              3. Filetes sobresaliendo de la tuerca
            </h3>
            <span className="font-mono text-[11px] text-unnoba-sky">T.8.2.3</span>
          </div>
          <p className="text-xs text-slate-400">
            Mínimo reglamentario: <strong className="text-unnoba-sky">{filetesMinimos} filetes</strong> completos visibles.
          </p>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => setFiletes((prev) => Math.max(0, Number(prev || 0) - 1))}
              aria-label="Restar un filete"
              className="p-3 rounded-xl bg-unnoba-bg border border-slate-700 hover:border-unnoba-sky text-unnoba-text transition-colors"
            >
              <Minus className="w-4 h-4" />
            </button>

            <input
              type="number"
              min="0"
              step="1"
              value={filetes}
              onChange={(e) => setFiletes(e.target.value)}
              aria-label="Cantidad de filetes sobresaliendo"
              className={`w-full text-center text-2xl font-extrabold py-2 rounded-xl bg-unnoba-bg border focus:outline-none ${
                Number(filetes) >= filetesMinimos
                  ? 'border-emerald-400/70 text-emerald-300'
                  : 'border-rose-500 text-rose-300'
              }`}
            />

            <button
              type="button"
              onClick={() => setFiletes((prev) => Number(prev || 0) + 1)}
              aria-label="Sumar un filete"
              className="p-3 rounded-xl bg-unnoba-bg border border-slate-700 hover:border-unnoba-sky text-unnoba-text transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* Paso 4: Seguro positivo */}
        <section className="bg-unnoba-card border border-slate-700/70 rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-unnoba-text">
              4. Seguro positivo
            </h3>
            <span className="font-mono text-[11px] text-unnoba-sky">T.8.3 / BR.5.4.7</span>
          </div>
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {OPCIONES_SEGURO.map((op) => {
              const selected = seguroId === op.id;
              return (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => setSeguroId(op.id)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium flex items-center justify-between gap-2 transition-all ${
                    selected
                      ? op.valido
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                        : 'bg-rose-500/20 border-rose-400 text-rose-100'
                      : 'bg-unnoba-bg/70 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <span>{op.label}</span>
                  {selected &&
                    (op.valido ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    ))}
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Lista colapsable de zonas críticas */}
      <section className="bg-unnoba-card border border-slate-700/70 rounded-2xl overflow-hidden shadow-md">
        <button
          type="button"
          onClick={() => setZonasAbiertas((prev) => !prev)}
          aria-expanded={zonasAbiertas}
          className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-unnoba-navy/50 transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-unnoba-sky shrink-0" />
            <div>
              <h3 className="text-base font-bold text-unnoba-text">
                Zonas Críticas Alcanzadas ({buloneria?.zonas_criticas?.length ?? 0})
              </h3>
              <p className="text-xs text-slate-400">
                Tocá para {zonasAbiertas ? 'ocultar' : 'ver'} todas las zonas del vehículo donde rige esta regla.
              </p>
            </div>
          </div>
          {zonasAbiertas ? (
            <ChevronUp className="w-5 h-5 text-unnoba-sky shrink-0" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
          )}
        </button>

        {zonasAbiertas && (
          <div className="px-5 pb-5 pt-1 border-t border-slate-700/70">
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-3">
              {(buloneria?.zonas_criticas ?? []).map((zona) => (
                <li
                  key={zona}
                  className="flex items-center gap-2.5 bg-unnoba-bg/75 border border-slate-700/60 rounded-xl px-3.5 py-2.5 text-sm text-unnoba-text"
                >
                  <span className="w-2 h-2 rounded-full bg-unnoba-sky shrink-0" />
                  <span>{zona}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
