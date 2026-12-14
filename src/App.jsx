import React, { useState } from 'react';
import BuloneriaView from './components/BuloneriaView';
import ChecklistView from './components/ChecklistView';
import Dashboard from './components/Dashboard';
import EntregablesView from './components/EntregablesView';
import Layout from './components/Layout';
import reglasData from './data/reglas_fsaeb_2026.json';
import {
  actualizarProgresoItem,
  cargarProgreso,
  exportarProgresoJSON,
  importarProgresoJSON,
} from './utils/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState('resumen');
  const [filtroSeccion, setFiltroSeccion] = useState('todas');
  const [progreso, setProgreso] = useState(() => cargarProgreso());
  const [notificacion, setNotificacion] = useState(null);

  const mostrarNotificacion = (tipo, mensaje) => {
    setNotificacion({ tipo, mensaje });
  };

  const handleUpdateItem = (id, cambios) => {
    const actualizado = actualizarProgresoItem(id, cambios);
    setProgreso(actualizado);
  };

  const handleSelectSeccion = (seccionId) => {
    setFiltroSeccion(seccionId);
    setActiveTab('checklist');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExportar = () => {
    try {
      const payload = exportarProgresoJSON();
      mostrarNotificacion(
        'ok',
        `Avance exportado correctamente (${payload.total_items} ítems con registro guardado).`
      );
    } catch (error) {
      mostrarNotificacion('error', error.message || 'No se pudo exportar el avance.');
    }
  };

  const handleImportar = async (file) => {
    try {
      const { progreso: restaurado, totalItems } = await importarProgresoJSON(file);
      setProgreso(restaurado);
      mostrarNotificacion(
        'ok',
        `Avance importado y restaurado correctamente (${totalItems} ítems).`
      );
    } catch (error) {
      mostrarNotificacion('error', error.message || 'No se pudo importar el archivo JSON.');
    }
  };

  const renderVista = () => {
    switch (activeTab) {
      case 'resumen':
        return (
          <Dashboard
            reglasData={reglasData}
            progreso={progreso}
            onSelectSeccion={handleSelectSeccion}
          />
        );
      case 'checklist':
        return (
          <ChecklistView
            secciones={reglasData.secciones}
            progreso={progreso}
            onUpdateItem={handleUpdateItem}
            filtroSeccion={filtroSeccion}
            onChangeFiltroSeccion={setFiltroSeccion}
          />
        );
      case 'entregables':
        return (
          <EntregablesView
            nomenclatura={reglasData.nomenclatura}
            entregables={reglasData.entregables}
            progreso={progreso}
            onUpdateItem={handleUpdateItem}
          />
        );
      case 'buloneria':
        return <BuloneriaView buloneria={reglasData.buloneria_critica} />;
      default:
        return null;
    }
  };

  return (
    <Layout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onExportar={handleExportar}
      onImportar={handleImportar}
      notificacion={notificacion}
      onCerrarNotificacion={() => setNotificacion(null)}
    >
      {renderVista()}
    </Layout>
  );
}
