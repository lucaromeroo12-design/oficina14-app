import { NextResponse } from 'next/server';
import { todos, guardar, borrar, COLECCIONES } from '@/lib/store';

// API para las rutinas (comité de crecimiento, jornadas) y para la app.
// GET /api/data/propuestas · POST con un documento (con id actualiza, sin id crea) · DELETE ?id=
export const dynamic = 'force-dynamic';

function valida(col) { return COLECCIONES.includes(col); }

export async function GET(_req, { params }) {
  const { col } = await params;
  if (!valida(col)) return NextResponse.json({ error: 'Colección desconocida' }, { status: 404 });
  return NextResponse.json(await todos(col));
}

export async function POST(req, { params }) {
  const { col } = await params;
  if (!valida(col)) return NextResponse.json({ error: 'Colección desconocida' }, { status: 404 });
  const body = await req.json();
  const docs = Array.isArray(body) ? body : [body];
  const out = [];
  for (const d of docs) out.push(await guardar(col, d));
  return NextResponse.json(Array.isArray(body) ? out : out[0]);
}

export async function DELETE(req, { params }) {
  const { col } = await params;
  const id = req.nextUrl.searchParams.get('id');
  if (!valida(col) || !id) return NextResponse.json({ error: 'Falta id' }, { status: 400 });
  await borrar(col, id);
  return NextResponse.json({ ok: true });
}
