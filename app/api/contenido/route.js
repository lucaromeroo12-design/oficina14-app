import { NextResponse } from 'next/server';
import { todos, guardar } from '@/lib/store';
import { contenidoRepo } from '@/lib/sync';

// Para la tarea que publica: GET devuelve cada pieza con su estado; POST {id, estado, permalink?, publicadoEn?, error?}.
export const dynamic = 'force-dynamic';

export async function GET() {
  const [repo, dec] = await Promise.all([contenidoRepo(), todos('contenido')]);
  const m = new Map(dec.map((d) => [d.id, d]));
  return NextResponse.json(repo.map((p) => ({ ...p, ...(m.get(p.id) || {}), estado: m.get(p.id)?.estado || 'pendiente' })));
}

export async function POST(req) {
  const b = await req.json();
  if (!b?.id || !['publicado', 'error', 'aprobado'].includes(b.estado)) return NextResponse.json({ error: 'Datos inválidos' }, { status: 400 });
  const repo = await contenidoRepo();
  if (!repo.find((p) => p.id === b.id)) return NextResponse.json({ error: 'No existe' }, { status: 404 });
  const doc = { id: b.id, estado: b.estado };
  for (const k of ['permalink', 'publicadoEn', 'error', 'publicados']) if (b[k] != null) doc[k] = b[k];
  return NextResponse.json(await guardar('contenido', doc));
}
