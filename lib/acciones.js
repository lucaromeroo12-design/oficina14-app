'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { guardar, uno, todos } from './store';

const hoyAR = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' });

export async function decidir(formData) {
  const id = String(formData.get('id'));
  const decision = String(formData.get('decision')); // aprobada | despues | descartada
  let p = await uno('propuestas', id);
  if (!p) {
    const { propuestasSync } = await import('./sync');
    p = (await propuestasSync()).find((x) => x.id === id);
    if (!p) return;
  }
  await guardar('propuestas', { ...p, id, estado: decision, decididoEn: new Date().toISOString() });
  if (decision === 'aprobada') {
    await guardar('bitacora', {
      fecha: hoyAR(), cliente: p.cliente, propuesta: id,
      titulo: `Aprobado: ${p.titulo}`,
      texto: p.impacto ? `Qué esperamos: ${p.impacto}. Se mide el ${medirEl(p.impactoDias)}.` : '',
      medirEl: medirEl(p.impactoDias),
    });
  }
  revalidatePath('/');
}

function medirEl(dias = 7) {
  const d = new Date(); d.setDate(d.getDate() + Number(dias || 7));
  return d.toLocaleDateString('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' });
}

export async function guardarCerebro(formData) {
  const id = String(formData.get('id'));
  const c = await uno('clientes', id);
  if (!c) return;
  const cerebro = { ...c.cerebro };
  for (const k of ['quienes', 'oferta', 'objetivos', 'tono']) cerebro[k] = String(formData.get(k) || '');
  const nota = String(formData.get('nota') || '').trim();
  if (nota) cerebro.notas = [{ fecha: hoyAR(), texto: nota }, ...(cerebro.notas || [])];
  await guardar('clientes', { id, cerebro });
  revalidatePath(`/clientes/${id}`);
}

export async function sumarMes(formData) {
  const id = String(formData.get('id'));
  const c = await uno('clientes', id);
  if (!c) return;
  const mes = String(formData.get('mes'));
  const fila = { mes, ventas: Number(formData.get('ventas') || 0), facturacion: Number(formData.get('facturacion') || 0), inversion: Number(formData.get('inversion') || 0) };
  const metricas = [...(c.metricas || []).filter((m) => m.mes !== mes), fila].sort((a, b) => a.mes.localeCompare(b.mes));
  await guardar('clientes', { id, metricas });
  revalidatePath(`/clientes/${id}`);
}

export async function nuevoCliente(formData) {
  const nombre = String(formData.get('nombre') || '').trim();
  if (!nombre) return;
  const id = nombre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const existe = (await todos('clientes')).some((c) => c.id === id);
  await guardar('clientes', {
    id: existe ? `${id}-${Date.now().toString(36).slice(-3)}` : id,
    nombre, rubro: String(formData.get('rubro') || ''), plan: String(formData.get('plan') || 'Auditoría'), estado: 'nuevo', tipo: 'cliente',
    cerebro: { quienes: '', oferta: '', objetivos: '', tono: '', notas: [] }, metricas: [],
  });
  revalidatePath('/clientes');
  redirect(`/clientes/${existe ? '' : id}`);
}

export async function guardarAuditoria(datos) {
  const a = await guardar('auditorias', datos);
  revalidatePath('/auditoria');
  return a.id;
}

export async function sumarCasoVivo(formData) {
  const id = String(formData.get('id'));
  const v = await uno('vivos', id);
  if (!v) return;
  const caso = { quien: String(formData.get('quien') || ''), cuenta: String(formData.get('cuenta') || ''), duda: String(formData.get('duda') || '') };
  if (!caso.quien) return;
  await guardar('vivos', { id, casos: [...(v.casos || []), caso] });
  revalidatePath('/vivo');
}

import { espejarConexiones } from './github';
import { SEED } from './seed';

async function conexionesDe(id) {
  const c = await uno('clientes', id);
  if (!c) return null;
  return { c, lista: c.conexiones ?? (SEED.clientes.find((x) => x.id === id)?.conexiones || []) };
}

async function guardarConexiones(id, conexiones) {
  await guardar('clientes', { id, conexiones });
  const r = await espejarConexiones(await todos('clientes'));
  revalidatePath(`/clientes/${id}`);
  return r;
}

export async function agregarConexion(clienteId, conector, valor) {
  const d = await conexionesDe(clienteId);
  if (!d || !conector) return { ok: false };
  const lista = [...d.lista.filter((x) => x.id !== conector), { id: conector, valor: String(valor || '').trim(), estado: 'pendiente', agregada: hoyAR() }];
  return guardarConexiones(clienteId, lista);
}

export async function cambiarConexion(clienteId, conector, estado) {
  const d = await conexionesDe(clienteId);
  if (!d) return { ok: false };
  return guardarConexiones(clienteId, d.lista.map((x) => (x.id === conector ? { ...x, estado } : x)));
}

export async function quitarConexion(clienteId, conector) {
  const d = await conexionesDe(clienteId);
  if (!d) return { ok: false };
  return guardarConexiones(clienteId, d.lista.filter((x) => x.id !== conector));
}

// ---- Panel del cliente ----
export async function generarPanel(clienteId) {
  const c = await uno('clientes', clienteId);
  if (!c) return null;
  const bytes = crypto.getRandomValues(new Uint8Array(18));
  const token = Buffer.from(bytes).toString('base64url');
  await guardar('clientes', { id: clienteId, panelToken: token });
  revalidatePath(`/clientes/${clienteId}`);
  return token;
}

export async function cerrarPanel(clienteId) {
  await guardar('clientes', { id: clienteId, panelToken: null });
  revalidatePath(`/clientes/${clienteId}`);
}


import { clientePorToken } from './panel';

export async function decidirCliente(formData) {
  const token = String(formData.get('t') || '');
  const c = await clientePorToken(token);
  if (!c) return;
  const id = String(formData.get('id'));
  const decision = String(formData.get('decision'));
  if (!['aprobada', 'despues', 'descartada'].includes(decision)) return;
  let p = await uno('propuestas', id);
  if (!p) {
    const { propuestasSync } = await import('./sync');
    p = (await propuestasSync()).find((x) => x.id === id);
  }
  if (!p || p.cliente !== c.id) return;
  await guardar('propuestas', { ...p, id, estado: decision, decididoEn: new Date().toISOString(), decidioCliente: true });
  if (decision === 'aprobada') {
    await guardar('bitacora', { fecha: hoyAR(), cliente: c.id, propuesta: id, titulo: `${c.nombre} aprobó: ${p.titulo}`, medirEl: medirEl(p.impactoDias) });
  }
  revalidatePath(`/p/${token}`);
  revalidatePath('/');
}

// ---- Contenido ----
export async function decidirContenido(id, decision, comentario = '') {
  if (!['aprobado', 'cambios', 'descartado', 'pendiente'].includes(decision)) return { ok: false };
  const { contenidoRepo } = await import('./sync');
  const pieza = (await contenidoRepo()).find((x) => x.id === id);
  if (!pieza) return { ok: false };
  await guardar('contenido', { id, estado: decision, comentario: String(comentario || ''), decididoEn: new Date().toISOString() });
  revalidatePath('/redes');
  revalidatePath('/');
  return { ok: true };
}
