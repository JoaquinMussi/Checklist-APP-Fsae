export const STORAGE_KEY = 'fsaeb2026_progreso';
export const IDB_NAME = 'fsaeb2026_fotos';
export const IDB_VERSION = 1;
export const IDB_STORE = 'fotos';

export const ESTADOS_VALIDOS = ['pendiente', 'en_revision', 'cumple', 'no_cumple'];

export const DEFAULT_ITEM_PROGRESO = Object.freeze({
  estado: 'pendiente',
  responsable: '',
  notas: '',
  fecha_limite_custom: '',
});

/**
 * Normaliza un registro individual de progreso garantizando la estructura esperada.
 */
function normalizarRegistro(registro) {
  if (!registro || typeof registro !== 'object' || Array.isArray(registro)) {
    return { ...DEFAULT_ITEM_PROGRESO };
  }

  const estado = ESTADOS_VALIDOS.includes(registro.estado)
    ? registro.estado
    : DEFAULT_ITEM_PROGRESO.estado;

  return {
    estado,
    responsable: typeof registro.responsable === 'string' ? registro.responsable : '',
    notas: typeof registro.notas === 'string' ? registro.notas : '',
    fecha_limite_custom:
      typeof registro.fecha_limite_custom === 'string' ? registro.fecha_limite_custom : '',
  };
}

// ============================================================================
// localStorage — Progreso por ID ("CH-01", "ENT-SES", etc.)
// ============================================================================

/**
 * Lee el objeto de progreso desde localStorage bajo la clave fsaeb2026_progreso.
 * @returns {Record<string, { estado: string, responsable: string, notas: string, fecha_limite_custom: string }>}
 */
export function cargarProgreso() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }

    const limpio = {};
    for (const [id, valor] of Object.entries(parsed)) {
      if (typeof id === 'string' && id.trim().length > 0) {
        limpio[id] = normalizarRegistro(valor);
      }
    }
    return limpio;
  } catch (error) {
    console.error('Error al leer progreso desde localStorage:', error);
    return {};
  }
}

/**
 * Guarda el objeto completo de progreso en localStorage.
 * @param {Record<string, object>} progreso
 */
export function guardarProgreso(progreso) {
  if (!progreso || typeof progreso !== 'object' || Array.isArray(progreso)) {
    throw new Error('El progreso a guardar debe ser un objeto indexado por ID.');
  }
  const normalizado = {};
  for (const [id, valor] of Object.entries(progreso)) {
    if (typeof id === 'string' && id.trim().length > 0) {
      normalizado[id] = normalizarRegistro(valor);
    }
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizado));
  return normalizado;
}

/**
 * Obtiene el estado de un ítem específico con valores por defecto.
 * @param {string} id
 * @param {Record<string, object>} [progresoActual]
 */
export function obtenerProgresoItem(id, progresoActual) {
  const fuente = progresoActual ?? cargarProgreso();
  return normalizarRegistro(fuente[id]);
}

/**
 * Actualiza un ítem específico y persiste el cambio en localStorage.
 * @param {string} id
 * @param {Partial<{ estado: string, responsable: string, notas: string, fecha_limite_custom: string }>} cambios
 */
export function actualizarProgresoItem(id, cambios) {
  const actual = cargarProgreso();
  const previo = normalizarRegistro(actual[id]);
  const actualizado = {
    ...actual,
    [id]: normalizarRegistro({ ...previo, ...cambios }),
  };
  return guardarProgreso(actualizado);
}

/**
 * Elimina todo el progreso guardado en localStorage.
 */
export function limpiarProgreso() {
  window.localStorage.removeItem(STORAGE_KEY);
}

// ============================================================================
// Exportar / Importar avance (.json)
// ============================================================================

/**
 * Descarga un archivo .json con fecha conteniendo el progreso actual de localStorage.
 */
export function exportarProgresoJSON() {
  const progreso = cargarProgreso();
  const hoy = new Date();
  const yyyy = hoy.getFullYear();
  const mm = String(hoy.getMonth() + 1).padStart(2, '0');
  const dd = String(hoy.getDate()).padStart(2, '0');
  const fechaStr = `${yyyy}-${mm}-${dd}`;

  const payload = {
    app: 'Checklist FSAE Brasil 2026 — UNNOBA ET Motorsport',
    schema_version: 1,
    storage_key: STORAGE_KEY,
    exportado_en: hoy.toISOString(),
    total_items: Object.keys(progreso).length,
    progreso,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `fsaeb2026_progreso_${fechaStr}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Liberar el objeto URL tras iniciar la descarga
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return payload;
}

/**
 * Valida un objeto importado y restaura el progreso en localStorage.
 * Acepta tanto el formato envuelto ({ progreso: { ... } }) como el mapa plano ({ "CH-01": { ... } }).
 * @param {File} file
 * @returns {Promise<{ progreso: Record<string, object>, totalItems: number }>}
 */
export async function importarProgresoJSON(file) {
  if (!file) {
    throw new Error('No se seleccionó ningún archivo para importar.');
  }

  let texto;
  try {
    texto = await file.text();
  } catch {
    throw new Error('No se pudo leer el archivo seleccionado.');
  }

  let parsed;
  try {
    parsed = JSON.parse(texto);
  } catch {
    throw new Error('El archivo no contiene un JSON válido.');
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Estructura de archivo inválida: se esperaba un objeto JSON.');
  }

  // Soportar wrapper oficial { progreso: {...} } o mapa directo { "CH-01": {...} }
  const mapaCrudo =
    parsed.progreso && typeof parsed.progreso === 'object' && !Array.isArray(parsed.progreso)
      ? parsed.progreso
      : parsed;

  const entradas = Object.entries(mapaCrudo);
  const progresoValidado = {};

  for (const [id, valor] of entradas) {
    if (typeof id !== 'string' || !id.trim()) {
      throw new Error('Se encontró un ID de ítem inválido en el archivo.');
    }
    if (!valor || typeof valor !== 'object' || Array.isArray(valor)) {
      throw new Error(`El registro del ítem "${id}" tiene un formato inválido.`);
    }
    if (valor.estado !== undefined && !ESTADOS_VALIDOS.includes(valor.estado)) {
      throw new Error(
        `Estado inválido "${valor.estado}" en el ítem "${id}". Valores permitidos: ${ESTADOS_VALIDOS.join(', ')}.`
      );
    }
    if (valor.responsable !== undefined && typeof valor.responsable !== 'string') {
      throw new Error(`El campo "responsable" del ítem "${id}" debe ser texto.`);
    }
    if (valor.notas !== undefined && typeof valor.notas !== 'string') {
      throw new Error(`El campo "notas" del ítem "${id}" debe ser texto.`);
    }
    if (
      valor.fecha_limite_custom !== undefined &&
      typeof valor.fecha_limite_custom !== 'string'
    ) {
      throw new Error(`El campo "fecha_limite_custom" del ítem "${id}" debe ser texto.`);
    }

    progresoValidado[id] = normalizarRegistro(valor);
  }

  guardarProgreso(progresoValidado);

  return {
    progreso: progresoValidado,
    totalItems: Object.keys(progresoValidado).length,
  };
}

// ============================================================================
// IndexedDB (fsaeb2026_fotos) — Fotos locales comprimidas indexadas por id
// ============================================================================

function abrirDBFotos() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB no está disponible en este navegador.'));
      return;
    }

    const request = indexedDB.open(IDB_NAME, IDB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        const store = db.createObjectStore(IDB_STORE, { keyPath: 'fotoId' });
        store.createIndex('by_itemId', 'itemId', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error || new Error('No se pudo abrir la base de datos de fotos.'));
  });
}

/**
 * Comprime una imagen (File o Blob) a dataURL JPEG usando Canvas (máx. 800px de ancho por defecto)
 * para ahorrar espacio offline en el celular.
 * @param {File|Blob} file
 * @param {{ maxWidth?: number, quality?: number }} [opciones]
 * @returns {Promise<{ dataUrl: string, mimeType: string, size: number }>}
 */
export function comprimirImagen(file, { maxWidth = 800, quality = 0.75 } = {}) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Error al leer la imagen seleccionada.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('El archivo no es una imagen válida.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxWidth) {
          const ratio = maxWidth / width;
          width = maxWidth;
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('No se pudo inicializar el contexto de compresión.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        const mimeType = 'image/jpeg';
        const dataUrl = canvas.toDataURL(mimeType, quality);
        const size = Math.round((dataUrl.length * 3) / 4);
        resolve({ dataUrl, mimeType, size });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Guarda una foto local (comprimida automáticamente a máx. 800px de ancho si es File/Blob) asociada a un itemId.
 * @param {string} itemId - ID del ítem (ej: "CH-01", "ENT-SES")
 * @param {File|Blob|string} archivoODataUrl
 * @param {{ comprimir?: boolean, maxWidth?: number, quality?: number, nombre?: string }} [opciones]
 */
export async function guardarFoto(
  itemId,
  archivoODataUrl,
  { comprimir = true, maxWidth = 800, quality = 0.75, nombre } = {}
) {
  if (!itemId || typeof itemId !== 'string') {
    throw new Error('Se requiere un ID de ítem válido para guardar la foto.');
  }

  let dataUrl;
  let mimeType = 'image/jpeg';
  let size = 0;
  let nombreFinal = nombre || `foto_${itemId}_${Date.now()}.jpg`;

  if (typeof archivoODataUrl === 'string') {
    dataUrl = archivoODataUrl;
    size = Math.round((dataUrl.length * 3) / 4);
  } else if (archivoODataUrl instanceof Blob) {
    if (archivoODataUrl instanceof File && !nombre) {
      nombreFinal = archivoODataUrl.name;
    }
    if (comprimir) {
      const comprimida = await comprimirImagen(archivoODataUrl, { maxWidth, quality });
      dataUrl = comprimida.dataUrl;
      mimeType = comprimida.mimeType;
      size = comprimida.size;
    } else {
      dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('No se pudo leer el archivo de imagen.'));
        reader.readAsDataURL(archivoODataUrl);
      });
      mimeType = archivoODataUrl.type || 'image/jpeg';
      size = archivoODataUrl.size;
    }
  } else {
    throw new Error('La foto debe ser un File, Blob o string base64/dataURL.');
  }

  const db = await abrirDBFotos();
  const registro = {
    fotoId: `${itemId}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    itemId,
    nombre: nombreFinal,
    mimeType,
    dataUrl,
    size,
    fecha: new Date().toISOString(),
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    const store = tx.objectStore(IDB_STORE);
    const req = store.put(registro);

    req.onsuccess = () => resolve(registro);
    req.onerror = () => reject(req.error || new Error('No se pudo guardar la foto en IndexedDB.'));
    tx.oncomplete = () => db.close();
  });
}

/**
 * Obtiene todas las fotos asociadas a un itemId.
 * @param {string} itemId
 * @returns {Promise<Array<{ fotoId: string, itemId: string, nombre: string, mimeType: string, dataUrl: string, size: number, fecha: string }>>}
 */
export async function obtenerFotos(itemId) {
  const db = await abrirDBFotos();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readonly');
    const store = tx.objectStore(IDB_STORE);
    const index = store.index('by_itemId');
    const req = index.getAll(itemId);

    req.onsuccess = () => {
      const fotos = (req.result || []).sort((a, b) => a.fecha.localeCompare(b.fecha));
      resolve(fotos);
    };
    req.onerror = () => reject(req.error || new Error('No se pudieron leer las fotos.'));
    tx.oncomplete = () => db.close();
  });
}

/**
 * Elimina una foto individual por su fotoId.
 * @param {string} fotoId
 */
export async function eliminarFoto(fotoId) {
  const db = await abrirDBFotos();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    const store = tx.objectStore(IDB_STORE);
    const req = store.delete(fotoId);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error || new Error('No se pudo eliminar la foto.'));
    tx.oncomplete = () => db.close();
  });
}

/**
 * Elimina todas las fotos asociadas a un itemId.
 * @param {string} itemId
 */
export async function eliminarFotosDeItem(itemId) {
  const fotos = await obtenerFotos(itemId);
  if (fotos.length === 0) return 0;

  const db = await abrirDBFotos();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    const store = tx.objectStore(IDB_STORE);
    for (const foto of fotos) {
      store.delete(foto.fotoId);
    }

    tx.oncomplete = () => {
      db.close();
      resolve(fotos.length);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('Error al eliminar las fotos del ítem.'));
    };
  });
}
