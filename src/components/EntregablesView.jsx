import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileSpreadsheet,
  HelpCircle,
  Scale,
  User,
  XCircle,
} from 'lucide-react';
import { obtenerProgresoItem } from '../utils/storage';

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
    label: 'Entregado',
    icon: CheckCircle2,
    activeClass: 'bg-emerald-500/25 text-emerald-200 border-emerald-400',
    idleClass: 'bg-unnoba-bg/70 text-slate-300 border-slate-700 hover:border-emerald-500/50',
  },
  {
    id: 'no_cumple',
    label: 'Rechazado',
    icon: XCircle,
    activeClass: 'bg-rose-500/25 text-rose-200 border-rose-400',
    idleClass: 'bg-unnoba-bg/70 text-slate-300 border-slate-700 hover:border-rose-500/50',
  },
];

const GRUPO_BADGE = {
  Tech: 'bg-unnoba-sky/20 text-unnoba-sky border-unnoba-sky/40',
  Other: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
  Ninguno: 'bg-slate-700/60 text-slate-300 border-slate-600',
};

/**
 * Calcula los días restantes hasta una fecha YYYY-MM-DD usando medianoche local.
 */
function calcularDiasRestantes(fechaStr) {
  if (!fechaStr) return null;
  const partes = fechaStr.split('-').map(Number);
  if (partes.length !== 3 || partes.some(Number.isNaN)) return null;

  const [anio, mes, dia] = partes;
  const objetivo = new Date(anio, mes - 1, dia);
  const ahora = new Date();
  const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  const diffMs = objetivo.getTime() - hoy.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export default function EntregablesView({
  nomenclatura,
  entregables,
  progreso,
  onUpdateItem,
}) {
  const [teamNumber, setTeamNumber] = useState('01');
  const [entregableId, setEntregableId] = useState(entregables?.[0]?.id || 'ENT-SES');
  const [correccion, setCorreccion] = useState('');
  const [institucion, setInstitucion] = useState('UNNOBA');
  const [teamName, setTeamName] = useState('ETMotorsport');
  const [pesoMB, setPesoMB] = useState('');
  const [copiado, setCopiado] = useState(false);

  const entregableSeleccionado = useMemo(() => {
    return (entregables ?? []).find((e) => e.id === entregableId) || entregables?.[0];
  }, [entregables, entregableId]);

  const validacion = useMemo(() => {
    const errores = [];
    const acronymBase = entregableSeleccionado?.sigla || 'SES';
    const corrTrim = correccion.trim();
    const acronymCompleto = corrTrim ? `${acronymBase}${corrTrim}` : acronymBase;

    const nombreGenerado = `${teamNumber}_FSAEB2026_${acronymCompleto}_${institucion}_${teamName}`;

    // Validar número de equipo (exactamente 2 dígitos, sin letra E)
    if (!/^\d{2}$/.test(teamNumber)) {
      errores.push('El número de equipo debe tener exactamente 2 dígitos numéricos (ej. 01, 09, 41) sin letra E.');
    }

    // Validar índice de corrección opcional
    if (corrTrim && !/^[1-9]\d*$/.test(corrTrim)) {
      errores.push('El número de corrección debe ser un entero positivo (ej. 2 para SES2).');
    }

    // Validar institución y nombre de equipo sin espacios ni caracteres especiales
    if (!institucion || !/^[A-Za-z0-9]+$/.test(institucion)) {
      errores.push('La Institución solo puede contener letras y números, sin espacios ni acentos/símbolos.');
    }
    if (!teamName || !/^[A-Za-z0-9]+$/.test(teamName)) {
      errores.push('El Nombre de equipo solo puede contener letras y números, sin espacios ni símbolos.');
    }

    // Validación global de caracteres del nombre generado
    const patronValido = /^[0-9]{2}_FSAEB2026_[A-Za-z0-9]+_[A-Za-z0-9]+_[A-Za-z0-9]+$/.test(
      nombreGenerado
    );

    const penalidadNombre =
      errores.length > 0 || !patronValido
        ? Math.abs(nomenclatura?.penalidades?.nombre_incorrecto ?? 5)
        : 0;

    // Validar peso del archivo
    const limiteMB =
      entregableSeleccionado?.sigla === 'CREBOM'
        ? 200
        : entregableSeleccionado?.peso_max_mb ?? 25;

    const pesoNum = pesoMB === '' ? 0 : Number(pesoMB);
    const pesoInvalido = Number.isNaN(pesoNum) || pesoNum < 0;
    let excesoMB = 0;
    let penalidadPeso = 0;

    if (!pesoInvalido && limiteMB > 0 && pesoNum > limiteMB) {
      excesoMB = Number((pesoNum - limiteMB).toFixed(2));
      const bloques10MB = Math.ceil(excesoMB / 10);
      penalidadPeso =
        bloques10MB * Math.abs(nomenclatura?.penalidades?.exceso_peso_cada_10mb ?? 5);
    }

    const penalidadTotal = penalidadNombre + penalidadPeso;

    return {
      nombreGenerado,
      errores,
      patronValido,
      limiteMB,
      pesoNum,
      pesoInvalido,
      excesoMB,
      penalidadNombre,
      penalidadPeso,
      penalidadTotal,
    };
  }, [
    teamNumber,
    entregableSeleccionado,
    correccion,
    institucion,
    teamName,
    pesoMB,
    nomenclatura,
  ]);

  const handleCopiar = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(validacion.nombreGenerado);
      } else {
        const temp = document.createElement('textarea');
        temp.value = validacion.nombreGenerado;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      // Fallback silencioso
    }
  };

  const resumenEstados = useMemo(() => {
    const lista = entregables ?? [];
    let entregados = 0;
    for (const ent of lista) {
      if (obtenerProgresoItem(ent.id, progreso).estado === 'cumple') {
        entregados += 1;
      }
    }
    return { entregados, total: lista.length };
  }, [entregables, progreso]);

  return (
    <div className="space-y-6">
      {/* Alerta fija superior: Google Sheets + Resumen de penalidades */}
      <section
        role="alert"
        className="bg-rose-950/50 border border-rose-500/50 rounded-2xl p-4 sm:p-5 shadow-md space-y-3"
      >
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-rose-500/20 text-rose-300 shrink-0 mt-0.5">
            <AlertOctagon className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-rose-200">
              Advertencia crítica de entregas oficiales (.XLSX)
            </h2>
            <p className="text-sm text-rose-100/90 mt-1 leading-relaxed">
              {nomenclatura?.alerta_google_sheets}
            </p>
          </div>
        </div>

        {/* Resumen de penalidades */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2 border-t border-rose-500/25">
          <div className="bg-unnoba-bg/70 border border-rose-500/30 rounded-xl px-3 py-2">
            <p className="text-[11px] text-slate-400 uppercase tracking-wide">Nombre incorrecto</p>
            <p className="text-sm font-bold text-rose-300">
              {nomenclatura?.penalidades?.nombre_incorrecto ?? -5} pts
            </p>
          </div>
          <div className="bg-unnoba-bg/70 border border-rose-500/30 rounded-xl px-3 py-2">
            <p className="text-[11px] text-slate-400 uppercase tracking-wide">Demora cada 24 h</p>
            <p className="text-sm font-bold text-rose-300">
              {nomenclatura?.penalidades?.demora_24h ?? -20} pts / 24h
            </p>
          </div>
          <div className="bg-unnoba-bg/70 border border-rose-500/30 rounded-xl px-3 py-2">
            <p className="text-[11px] text-slate-400 uppercase tracking-wide">Exceso de peso</p>
            <p className="text-sm font-bold text-rose-300">
              {nomenclatura?.penalidades?.exceso_peso_cada_10mb ?? -5} pts / 10 MB
            </p>
          </div>
          <div className="bg-unnoba-bg/70 border border-rose-500/30 rounded-xl px-3 py-2">
            <p className="text-[11px] text-slate-400 uppercase tracking-wide">Formato / Plantilla</p>
            <p className="text-sm font-bold text-rose-300">
              {nomenclatura?.penalidades?.formato_plantilla ?? '-2 a -10'} pts
            </p>
          </div>
        </div>
      </section>

      {/* Validador de Nomenclatura y Peso en vivo */}
      <section className="bg-unnoba-card border border-slate-700/70 rounded-2xl p-5 sm:p-6 shadow-md space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-unnoba-navy text-unnoba-sky border border-unnoba-sky/30">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-unnoba-text">
                Validador de Nomenclatura y Peso en Vivo
              </h2>
              <p className="text-xs text-slate-400">
                Patrón oficial: <span className="font-mono text-unnoba-sky">{nomenclatura?.patron}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <div>
            <label
              htmlFor="val-team-num"
              className="block text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1"
            >
              Número de equipo (2 dígitos)
            </label>
            <input
              id="val-team-num"
              type="text"
              maxLength={4}
              value={teamNumber}
              onChange={(e) => setTeamNumber(e.target.value)}
              placeholder="01"
              className="w-full px-3 py-2 rounded-xl bg-unnoba-bg border border-slate-700 focus:border-unnoba-sky focus:outline-none text-sm font-mono text-unnoba-text"
            />
          </div>

          <div>
            <label
              htmlFor="val-entregable"
              className="block text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1"
            >
              Entregable (Sigla)
            </label>
            <select
              id="val-entregable"
              value={entregableId}
              onChange={(e) => setEntregableId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-unnoba-bg border border-slate-700 focus:border-unnoba-sky focus:outline-none text-sm text-unnoba-text"
            >
              {(entregables ?? []).map((ent) => (
                <option key={ent.id} value={ent.id}>
                  {ent.sigla} — {ent.nombre}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="val-correccion"
              className="block text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1"
            >
              Corrección opcional (ej. 2 → SES2)
            </label>
            <input
              id="val-correccion"
              type="text"
              value={correccion}
              onChange={(e) => setCorreccion(e.target.value)}
              placeholder="Vacío si es 1.ª entrega"
              className="w-full px-3 py-2 rounded-xl bg-unnoba-bg border border-slate-700 focus:border-unnoba-sky focus:outline-none text-sm font-mono text-unnoba-text placeholder:text-slate-500"
            />
          </div>

          <div>
            <label
              htmlFor="val-institucion"
              className="block text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1"
            >
              Institución
            </label>
            <input
              id="val-institucion"
              type="text"
              value={institucion}
              onChange={(e) => setInstitucion(e.target.value)}
              placeholder="UNNOBA"
              className="w-full px-3 py-2 rounded-xl bg-unnoba-bg border border-slate-700 focus:border-unnoba-sky focus:outline-none text-sm font-mono text-unnoba-text"
            />
          </div>

          <div>
            <label
              htmlFor="val-team-name"
              className="block text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1"
            >
              Nombre de equipo
            </label>
            <input
              id="val-team-name"
              type="text"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="ETMotorsport"
              className="w-full px-3 py-2 rounded-xl bg-unnoba-bg border border-slate-700 focus:border-unnoba-sky focus:outline-none text-sm font-mono text-unnoba-text"
            />
          </div>

          <div>
            <label
              htmlFor="val-peso"
              className="block text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1"
            >
              Peso del archivo (MB) · Límite:{' '}
              <span className="text-unnoba-sky">
                {validacion.limiteMB > 0 ? `${validacion.limiteMB} MB` : 'YouTube URL'}
              </span>
            </label>
            <div className="relative">
              <Scale className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="val-peso"
                type="number"
                min="0"
                step="0.1"
                value={pesoMB}
                onChange={(e) => setPesoMB(e.target.value)}
                placeholder={validacion.limiteMB > 0 ? `Máx. ${validacion.limiteMB}` : 'No aplica'}
                disabled={validacion.limiteMB === 0}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-unnoba-bg border border-slate-700 focus:border-unnoba-sky focus:outline-none text-sm font-mono text-unnoba-text placeholder:text-slate-500 disabled:opacity-50"
              />
            </div>
          </div>
        </div>

        {/* Resultado del nombre generado + botón Copiar */}
        <div className="bg-unnoba-bg border border-slate-700 rounded-xl p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                Nombre generado ({entregableSeleccionado?.formato})
              </p>
              <p
                className={`font-mono text-sm sm:text-base font-bold break-all mt-1 ${
                  validacion.errores.length === 0 ? 'text-unnoba-sky' : 'text-rose-300'
                }`}
              >
                {validacion.nombreGenerado}
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopiar}
              className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold border transition-colors shrink-0 ${
                copiado
                  ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400'
                  : 'bg-unnoba-sky/15 hover:bg-unnoba-sky/25 text-unnoba-sky border-unnoba-sky/40'
              }`}
            >
              {copiado ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiado ? '¡Copiado!' : 'Copiar nombre'}</span>
            </button>
          </div>

          {/* Estado de validación y penalidad estimada */}
          <div
            className={`rounded-xl px-3.5 py-2.5 border text-xs sm:text-sm ${
              validacion.penalidadTotal === 0 && !validacion.pesoInvalido
                ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
                : 'bg-rose-500/10 border-rose-500/40 text-rose-200'
            }`}
          >
            {validacion.penalidadTotal === 0 && !validacion.pesoInvalido ? (
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  Nomenclatura y peso válidos — Penalidad estimada: 0 pts.
                </span>
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-rose-300">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Penalidad estimada: -{validacion.penalidadTotal} pts</span>
                </div>
                <ul className="list-disc list-inside space-y-0.5 text-rose-200/90">
                  {validacion.errores.map((err) => (
                    <li key={err}>{err}</li>
                  ))}
                  {validacion.pesoInvalido && (
                    <li>Ingresá un peso válido mayor o igual a 0 MB.</li>
                  )}
                  {validacion.excesoMB > 0 && (
                    <li>
                      El archivo excede el límite de {validacion.limiteMB} MB en{' '}
                      <strong>{validacion.excesoMB} MB</strong> (-{validacion.penalidadPeso} pts
                      por bloques de 10 MB).
                    </li>
                  )}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Listado de entregables oficiales */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-unnoba-text">
              Entregables Oficiales FSAEB 2026
            </h2>
            <p className="text-xs text-slate-400">
              Cargá la fecha límite oficial de cada documento para activar las alertas de vencimiento.
            </p>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-unnoba-navy text-unnoba-sky border border-unnoba-sky/30">
            {resumenEstados.entregados} / {resumenEstados.total} entregados
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {(entregables ?? []).map((ent) => {
            const reg = obtenerProgresoItem(ent.id, progreso);
            const fechaActiva = reg.fecha_limite_custom || ent.fecha_limite || '';
            const dias = calcularDiasRestantes(fechaActiva);
            const esUrgente = dias !== null && dias < 7 && reg.estado !== 'cumple';

            let textoDias = null;
            if (dias !== null) {
              if (dias < 0) {
                textoDias = `Vencido hace ${Math.abs(dias)} día${Math.abs(dias) === 1 ? '' : 's'}`;
              } else if (dias === 0) {
                textoDias = '¡Vence HOY!';
              } else {
                textoDias = `Faltan ${dias} día${dias === 1 ? '' : 's'}`;
              }
            }

            return (
              <article
                key={ent.id}
                className={`bg-unnoba-card border rounded-2xl p-4 sm:p-5 shadow-md flex flex-col justify-between gap-4 ${
                  esUrgente
                    ? 'border-rose-500/60'
                    : reg.estado === 'cumple'
                    ? 'border-emerald-500/40'
                    : 'border-slate-700/70'
                }`}
              >
                <div className="space-y-2.5">
                  {/* Badges superiores */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-extrabold px-2.5 py-0.5 rounded-md bg-unnoba-navy text-unnoba-sky border border-unnoba-sky/40">
                      {ent.sigla}
                    </span>
                    <span className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700">
                      {ent.regla}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                        ent.obligatorio
                          ? 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                          : 'bg-slate-700/50 text-slate-300 border-slate-600'
                      }`}
                    >
                      {ent.obligatorio ? 'Obligatorio' : 'Opcional'}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                        GRUPO_BADGE[ent.grupo_penalidad] || GRUPO_BADGE.Ninguno
                      }`}
                    >
                      Grupo: {ent.grupo_penalidad}
                    </span>
                  </div>

                  {/* Título y metadatos */}
                  <div>
                    <h3 className="text-base font-bold text-unnoba-text">{ent.nombre}</h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400 mt-1">
                      <span>
                        Formato: <strong className="text-slate-200">{ent.formato}</strong>
                      </span>
                      <span>
                        Peso máx.:{' '}
                        <strong className="text-slate-200">
                          {ent.peso_max_mb > 0 ? `${ent.peso_max_mb} MB` : 'N/A (URL)'}
                        </strong>
                      </span>
                      <span>
                        Área: <strong className="text-slate-200">{ent.area}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Notas del reglamento */}
                  {ent.notas && (
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-unnoba-bg/60 border border-slate-700/50 rounded-xl p-3">
                      {ent.notas}
                    </p>
                  )}
                </div>

                {/* Controles interactivos (Estado, Responsable, Fecha límite) */}
                <div className="pt-3 border-t border-slate-700/70 space-y-3">
                  {/* Selector de estado */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {ESTADOS_CONFIG.map(({ id, label, icon: Icon, activeClass, idleClass }) => {
                      const activo = reg.estado === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => onUpdateItem(ent.id, { estado: id })}
                          className={`inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                            activo ? activeClass : idleClass
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Responsable + Fecha límite */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label
                        htmlFor={`ent-resp-${ent.id}`}
                        className="block text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1"
                      >
                        Responsable
                      </label>
                      <div className="relative">
                        <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id={`ent-resp-${ent.id}`}
                          type="text"
                          value={reg.responsable}
                          onChange={(e) =>
                            onUpdateItem(ent.id, { responsable: e.target.value })
                          }
                          placeholder="Responsable..."
                          className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-unnoba-bg border border-slate-700 focus:border-unnoba-sky focus:outline-none text-xs sm:text-sm text-unnoba-text placeholder:text-slate-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={`ent-fecha-${ent.id}`}
                        className="block text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1"
                      >
                        Fecha límite
                      </label>
                      <div className="relative">
                        <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id={`ent-fecha-${ent.id}`}
                          type="date"
                          value={fechaActiva}
                          onChange={(e) =>
                            onUpdateItem(ent.id, { fecha_limite_custom: e.target.value })
                          }
                          className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-unnoba-bg border border-slate-700 focus:border-unnoba-sky focus:outline-none text-xs sm:text-sm text-unnoba-text [color-scheme:dark]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Indicador de días restantes / Alerta roja */}
                  {textoDias && (
                    <div
                      className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold border ${
                        reg.estado === 'cumple'
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                          : esUrgente
                          ? 'bg-rose-500/15 border-rose-500/50 text-rose-200'
                          : 'bg-unnoba-navy/80 border-unnoba-sky/30 text-unnoba-sky'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        {esUrgente ? (
                          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                        ) : (
                          <Clock className="w-4 h-4 shrink-0" />
                        )}
                        {reg.estado === 'cumple'
                          ? `Entregado (${textoDias})`
                          : esUrgente
                          ? `${textoDias} — ¡Atención prioritaria!`
                          : textoDias}
                      </span>
                      <span className="font-mono opacity-80">{fechaActiva}</span>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
