import { NextResponse } from 'next/server';

// Acceso. Primera capa: la protección de Vercel (solo tu cuenta entra).
// Segunda capa opcional: si existe ADMIN_PASSWORD, pide clave y guarda una cookie.
// Las rutinas pueden usar /api con Authorization: Bearer <ROUTINE_TOKEN>.
export async function middleware(req) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith('/login') || pathname.startsWith('/api/login') || pathname.startsWith('/p/') || pathname.startsWith('/contenido/')) return NextResponse.next();

  const auth = req.headers.get('authorization') || '';
  if (pathname.startsWith('/api/') && process.env.ROUTINE_TOKEN && auth === `Bearer ${process.env.ROUTINE_TOKEN}`) return NextResponse.next();

  const clave = process.env.ADMIN_PASSWORD;
  if (!clave) return NextResponse.next();
  const sesion = req.cookies.get('o14')?.value;
  if (sesion && sesion === (await firma(clave))) return NextResponse.next();

  if (pathname.startsWith('/api/')) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  const url = req.nextUrl.clone(); url.pathname = '/login'; url.search = '';
  return NextResponse.redirect(url);
}

export async function firma(clave) {
  const data = new TextEncoder().encode(`oficina14:${clave}`);
  const h = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(h)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'] };
