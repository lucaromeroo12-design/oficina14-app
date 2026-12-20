'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/', txt: 'Inicio', ico: '◎' },
  { href: '/clientes', txt: 'Clientes', ico: '◫' },
  { href: '/redes', txt: 'Contenido', ico: '▶' },
  { href: '/auditoria', txt: 'Auditoría', ico: '↗' },
  { href: '/vivo', txt: 'Vivo', ico: '●' },
];

export default function Nav() {
  const p = usePathname();
  if (p.startsWith('/login') || p.startsWith('/p/')) return null;
  const activo = (h) => (h === '/' ? p === '/' : p.startsWith(h));
  return (
    <header className="nav">
      <div className="nav-in">
        <Link href="/" className="logo"><span>14</span> Oficina 14</Link>
        <nav>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={activo(l.href) ? 'on' : ''}>
              <i aria-hidden="true">{l.ico}</i>{l.txt}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
