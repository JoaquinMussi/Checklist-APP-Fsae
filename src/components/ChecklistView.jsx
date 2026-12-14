import React, { useMemo, useState } from 'react';
import { Filter, RotateCcw, Search, X } from 'lucide-react';
import { obtenerProgresoItem } from '../utils/storage';
import guiaVisualData from '../data/guia_visual_fsaeb.json';
import ChecklistItem from './ChecklistItem';
import GuiaVisualModal from './GuiaVisualModal';

const AREAS_FILTRO = ['Mecanica', 'Industrial', 'Electrica', 'Seguridad', 'General'];
const CRITICIDADES_FILTRO = [
  { id: 'critica', label: 'Crítica' },
  { id: 'alta', label: 'Alta' },
  { id: 'media', label: 'Media' },
];
const ESTADOS_FILTRO = [
  { id: 'todos', label: 'Todos los estados' },
  { id: 'pendiente', label: 'Pendiente' },
  { id: 'en_revision', label: 'En revisión' },
  { id: 'cumple', label: 'Cumple' },
  { id: 'no_cumple', label: 'No cumple' },
];

export default function ChecklistView({
  secciones,
  progreso,
  onUpdateItem,
  filtroSeccion,
  onChangeFiltroSeccion,
}) {
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [filtroArea, setFiltroArea] = useState('todas');
  const [filtroCriticidad, setFiltroCriticidad] = useState('todas');
  const [itemGuiaActivo, setItemGuiaActivo] = useState(null);

  const todosLosItems = useMemo(() => {
    return (secciones ?? []).flatMap((sec) =>
      (sec.items ?? []).map((item) => ({
        ...item,
        seccionId: sec.id,
        seccionNombre: sec.nombre,
      }))
    );
  }, [secciones]);

  const itemsFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();

    return todosLosItems.filter((item) => {
      if (filtroSeccion !== 'todas' && item.seccionId !== filtroSeccion) {
        return false;
      }

      const reg = obtenerProgresoItem(item.id, progreso);

      if (filtroEstado !== 'todos' && reg.estado !== filtroEstado) {
        return false;
      }

      if (filtroArea !== 'todas' && item.area !== filtroArea) {
        return false;
      }

      if (filtroCriticidad !== 'todas' && item.criticidad !== filtroCriticidad) {
        return false;
      }

      if (q) {
        const campos = [
          item.id,
          item.regla,
          item.titulo,
          item.descripcion,
          item.valor_objetivo,
          item.alerta_especial,
          item.fuente,
          item.area,
          item.seccionNombre,
          reg.responsable,
          reg.notas,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        if (!campos.includes(q)) {
          return false;
        }
      }

      return true;
    });
  }, [
    todosLosItems,
    progreso,
    busqueda,
    filtroSeccion,
    filtroEstado,
    filtroArea,
    filtroCriticidad,
  ]);

  const hayFiltrosActivos =
    busqueda.trim() !== '' ||
    filtroSeccion !== 'todas' ||
    filtroEstado !== 'todos' ||
    filtroArea !== 'todas' ||
    filtroCriticidad !== 'todas';

  const limpiarFiltros = () => {
    setBusqueda('');
    onChangeFiltroSeccion('todas');
    setFiltroEstado('todos');
    setFiltroArea('todas');
    setFiltroCriticidad('todas');
  };

  return (
    <div className="space-y-5">
      {/* Panel de buscador y filtros combinables */}
      <section className="bg-unnoba-card border border-slate-700/70 rounded-2xl p-4 sm:p-5 shadow-md space-y-4">
        {/* Buscador */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por texto libre o código de regla (ej. BR.5.4.6, F.6, arnés, brida)..."
            className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-unnoba-bg border border-slate-700 focus:border-unnoba-sky focus:outline-none text-sm text-unnoba-text placeholder:text-slate-500"
          />
          {busqueda && (
            <button
              type="button"
              onClick={() => setBusqueda('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-unnoba-text"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Selectores de filtros combinables */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Sección */}
          <div>
            <label
              htmlFor="filtro-seccion"
              className="block text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1"
            >
              Sección
            </label>
            <select
              id="filtro-seccion"
              value={filtroSeccion}
              onChange={(e) => onChangeFiltroSeccion(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-unnoba-bg border border-slate-700 focus:border-unnoba-sky focus:outline-none text-sm text-unnoba-text"
            >
              <option value="todas">Todas las secciones</option>
              {(secciones ?? []).map((sec) => (
                <option key={sec.id} value={sec.id}>
                  {sec.nombre}
                </option>
              ))}
            </select>
          </div>

          {/* Estado */}
          <div>
            <label
              htmlFor="filtro-estado"
              className="block text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1"
            >
              Estado
            </label>
            <select
              id="filtro-estado"
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-unnoba-bg border border-slate-700 focus:border-unnoba-sky focus:outline-none text-sm text-unnoba-text"
            >
              {ESTADOS_FILTRO.map((est) => (
                <option key={est.id} value={est.id}>
                  {est.label}
                </option>
              ))}
            </select>
          </div>

          {/* Área */}
          <div>
            <label
              htmlFor="filtro-area"
              className="block text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1"
            >
              Área
            </label>
            <select
              id="filtro-area"
              value={filtroArea}
              onChange={(e) => setFiltroArea(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-unnoba-bg border border-slate-700 focus:border-unnoba-sky focus:outline-none text-sm text-unnoba-text"
            >
              <option value="todas">Todas las áreas</option>
              {AREAS_FILTRO.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </div>

          {/* Criticidad */}
          <div>
            <label
              htmlFor="filtro-criticidad"
              className="block text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1"
            >
              Criticidad
            </label>
            <select
              id="filtro-criticidad"
              value={filtroCriticidad}
              onChange={(e) => setFiltroCriticidad(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-unnoba-bg border border-slate-700 focus:border-unnoba-sky focus:outline-none text-sm text-unnoba-text"
            >
              <option value="todas">Todas las criticidades</option>
              {CRITICIDADES_FILTRO.map((crit) => (
                <option key={crit.id} value={crit.id}>
                  {crit.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Barra de resultados + reset */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-400">
          <div className="inline-flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-unnoba-sky" />
            <span>
              Mostrando{' '}
              <strong className="text-unnoba-text">{itemsFiltrados.length}</strong> de{' '}
              <strong className="text-unnoba-text">{todosLosItems.length}</strong> ítems
            </span>
          </div>

          {hayFiltrosActivos && (
            <button
              type="button"
              onClick={limpiarFiltros}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-unnoba-sky hover:text-sky-300 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Limpiar filtros
            </button>
          )}
        </div>
      </section>

      {/* Listado de ítems */}
      {itemsFiltrados.length === 0 ? (
        <div className="bg-unnoba-card border border-slate-700/70 rounded-2xl p-8 text-center">
          <p className="text-base font-semibold text-unnoba-text">
            No se encontraron ítems con los filtros actuales.
          </p>
          <p className="text-sm text-slate-400 mt-1">
            Probá limpiar la búsqueda o cambiar los filtros de sección, estado, área o criticidad.
          </p>
          {hayFiltrosActivos && (
            <button
              type="button"
              onClick={limpiarFiltros}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-unnoba-sky/15 hover:bg-unnoba-sky/25 text-unnoba-sky border border-unnoba-sky/40 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Restablecer filtros
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {itemsFiltrados.map((item) => (
            <ChecklistItem
              key={item.id}
              item={item}
              seccionNombre={item.seccionNombre}
              registro={obtenerProgresoItem(item.id, progreso)}
              onUpdateItem={onUpdateItem}
              tieneGuia={Boolean(guiaVisualData[item.id])}
              onAbrirGuia={setItemGuiaActivo}
            />
          ))}
        </div>
      )}

      {/* Modal flotante de ayuda técnica / guía visual */}
      <GuiaVisualModal
        item={itemGuiaActivo}
        guia={itemGuiaActivo ? guiaVisualData[itemGuiaActivo.id] : null}
        onClose={() => setItemGuiaActivo(null)}
      />
    </div>
  );
}
