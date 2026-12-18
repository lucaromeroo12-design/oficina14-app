'use client';
import { useState, useTransition } from 'react';
import { generarPanel, cerrarPanel } from '@/lib/acciones';

export default function PanelCliente({ id, nombre, token: t0 }) {
  const [token, setToken] = useState(t0);
  const [aviso, setAviso] = useState('');
  const [pend, start] = useTransition();
  const url = token ? `${typeof window !== 'undefined' ? window.location.origin : ''}/p/${token}` : '';

  async function copiar() {
    const txt = `Hola! Este es tu panel de ${nombre} con Oficina 14: ${url}\n\nAhí ves tus ventas, cómo vienen tus anuncios y lo que estamos haciendo. Las propuestas las aprobás desde ahí. Es privado: no lo compartas.`;
    try { await navigator.clipboard.writeText(txt); setAviso('Mensaje con el link copiado.'); } catch { setAviso('No pude copiar. Seleccioná el link a mano.'); }
  }

  return (
    <section className="card">
      <div className="cab"><div><h2>👤 Panel del cliente</h2><p className="mut chico">Lo que ve {nombre}: ventas, anuncios y propuestas. Sin el cerebro ni las conexiones.</p></div></div>
      {token ? (
        <>
          <div className="link-p"><code>{url.replace(/^https?:\/\//, '')}</code></div>
          <div className="esc" style={{ marginTop: 10 }}>
            <button className="btn chico" onClick={copiar}>Copiar mensaje con el link</button>
            <a className="btn sec2 chico" href={`/p/${token}`} target="_blank" rel="noreferrer">Ver como cliente</a>
          </div>
          <details className="editar">
            <summary>Cambiar o cortar el acceso</summary>
            <p className="mut chico" style={{ marginTop: 8 }}>Si el link se compartió de más, generá uno nuevo: el anterior deja de andar.</p>
            <div className="esc" style={{ marginTop: 8 }}>
              <button className="btn sec2 chico" disabled={pend} onClick={() => start(async () => { setToken(await generarPanel(id)); setAviso('Link nuevo listo. El anterior ya no funciona.'); })}>Generar link nuevo</button>
              <button className="btn sec2 chico" style={{ color: 'var(--bad)' }} disabled={pend} onClick={() => start(async () => { await cerrarPanel(id); setToken(null); setAviso('Acceso cortado.'); })}>Cortar acceso</button>
            </div>
          </details>
        </>
      ) : (
        <button className="btn chico" disabled={pend} onClick={() => start(async () => setToken(await generarPanel(id)))}>{pend ? 'Creando…' : 'Crear link del panel'}</button>
      )}
      {aviso && <p className="aviso">{aviso}</p>}
    </section>
  );
}
