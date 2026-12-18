'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { guardar, uno, todos } from './store';

const hoyAR = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' });

export async function decidir(formData) {
  const id = String(formData.get('id'));
  const decision = String(formData.get('decision')); // aprobada | despues | descartada
  const p = await uno('propuestas', id);
  if (!p) return;
  await guardar('propuestas', { id, estado: decision, decididoEn: new Date().toISOString() });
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
