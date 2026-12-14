import React from 'react';
import ReactDOM from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import './index.css';

// Registra el Service Worker en modo autoUpdate para uso 100% offline en taller
registerSW({
  immediate: true,
  onOfflineReady() {
    // La app ya tiene todos sus recursos cacheados para funcionar sin conexión
  },
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
