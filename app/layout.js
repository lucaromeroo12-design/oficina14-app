import './globals.css';
import Nav from '@/components/Nav';

export const metadata = { title: 'Oficina 14', description: 'Tu equipo de IA, en una sola pantalla.' };
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#f3f4f8' };

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Nav />
        <main className="wrap">{children}</main>
      </body>
    </html>
  );
}
