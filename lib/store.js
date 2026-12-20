// Almacenamiento simple por colección. En Vercel usa Blob (un JSON por colección);
// en local guarda en ./.data. Cada documento tiene id, creado y actualizado.
import { promises as fs } from 'fs';
import path from 'path';
import { SEED } from './seed';

export const COLECCIONES = ['clientes', 'propuestas', 'tareas', 'bitacora', 'auditorias', 'vivos', 'casos', 'contenido'];
const usaBlob = !!(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);
// En Vercel sin Blob conectado no hay disco para escribir: se usa memoria (se pierde al reiniciar).
const soloMemoria = !usaBlob && !!process.env.VERCEL;
const memoria = {};
const dirLocal = path.join(process.cwd(), '.data');
const ruta = (col) => `db/${col}.json`;

async function leerCrudo(col) {
  if (soloMemoria) return memoria[col] || null;
  if (usaBlob) {
    const { get } = await import('@vercel/blob');
    const r = await get(ruta(col), { access: 'private', useCache: false });
    if (!r) return null;
    return JSON.parse(await new Response(r.stream).text());
  }
  try { return JSON.parse(await fs.readFile(path.join(dirLocal, `${col}.json`), 'utf8')); } catch { return null; }
}

async function escribirCrudo(col, docs) {
  if (soloMemoria) { memoria[col] = docs; return; }
  const cuerpo = JSON.stringify(docs, null, 1);
  if (usaBlob) {
    const { put } = await import('@vercel/blob');
    await put(ruta(col), cuerpo, { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' });
    return;
  }
  await fs.mkdir(dirLocal, { recursive: true });
  await fs.writeFile(path.join(dirLocal, `${col}.json`), cuerpo);
}

export async function todos(col) {
  if (!COLECCIONES.includes(col)) throw new Error('Colección desconocida');
  const docs = await leerCrudo(col);
  if (docs) return docs;
  const semilla = SEED[col] || [];
  if (semilla.length) await escribirCrudo(col, semilla);
  return semilla;
}

export async function uno(col, id) {
  return (await todos(col)).find((d) => d.id === id) || null;
}

export function nuevoId(prefijo) {
  return `${prefijo}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export async function guardar(col, doc) {
  const docs = await todos(col);
  const ahora = new Date().toISOString();
  const i = doc.id ? docs.findIndex((d) => d.id === doc.id) : -1;
  if (i >= 0) docs[i] = { ...docs[i], ...doc, actualizado: ahora };
  else docs.push({ id: doc.id || nuevoId(col.slice(0, 3)), creado: ahora, actualizado: ahora, ...doc });
  await escribirCrudo(col, docs);
  return i >= 0 ? docs[i] : docs[docs.length - 1];
}

export async function borrar(col, id) {
  const docs = (await todos(col)).filter((d) => d.id !== id);
  await escribirCrudo(col, docs);
}
