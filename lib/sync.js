// Lee lo que trae la sincronización diaria (archivos en data/sync dentro del repositorio)
// y lo combina con lo que se guardó en la app.
import { promises as fs } from 'fs';
import path from 'path';
import { SEED } from './seed';

const DIR = path.join(process.cwd(), 'data', 'sync');

async function leer(nombre) {
  try { return JSON.parse(await fs.readFile(path.join(DIR, nombre), 'utf8')); } catch { return null; }
}

// data/sync/clientes/<id>.json → { actualizado, metricas: [{mes, ventas, facturacion, inversion, fuente}], conexiones: {<id>: {estado, nota, ultima}}, resumen }
export async function syncCliente(id) {
  return leer(path.join('clientes', `${id}.json`));
}

// data/sync/propuestas.json → [{ id, cliente, titulo, problema, solucion, impacto, impactoDias, quien, autor, creado }]
export async function propuestasSync() {
  return (await leer('propuestas.json')) || [];
}

// Une métricas: lo sincronizado manda sobre lo cargado a mano para el mismo mes.
export function unirMetricas(manual = [], sync = []) {
  const m = new Map(manual.map((x) => [x.mes, x]));
  for (const s of sync) m.set(s.mes, { ...m.get(s.mes), ...s });
  return [...m.values()].sort((a, b) => a.mes.localeCompare(b.mes));
}

export async function clienteCompleto(c0) {
  // Clientes creados antes de que existieran las conexiones toman las de la semilla.
  const c = c0.conexiones ? c0 : { ...c0, conexiones: SEED.clientes.find((x) => x.id === c0.id)?.conexiones || [] };
  const s = await syncCliente(c.id);
  if (!s) return c;
  const conexiones = c.conexiones.map((x) => ({ ...x, ...(s.conexiones?.[x.id] || {}) }));
  return { ...c, metricas: unirMetricas(c.metricas, s.metricas), conexiones, sincronizado: s.actualizado, resumenSync: s.resumen, anuncios: s.anuncios || null };
}

// data/contenido.json → piezas que produce el estudio de contenido. Las decisiones viven en la app.
export async function contenidoRepo() {
  try { return JSON.parse(await fs.readFile(path.join(process.cwd(), 'data', 'contenido.json'), 'utf8')); } catch { return []; }
}
