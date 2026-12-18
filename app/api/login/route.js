import { NextResponse } from 'next/server';
import { firma } from '@/middleware';

export async function POST(req) {
  const form = await req.formData();
  const clave = String(form.get('clave') || '');
  const ok = process.env.ADMIN_PASSWORD && clave === process.env.ADMIN_PASSWORD;
  const res = NextResponse.redirect(new URL(ok ? '/' : '/login?e=1', req.url), 303);
  if (ok) res.cookies.set('o14', await firma(clave), { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30 });
  return res;
}
