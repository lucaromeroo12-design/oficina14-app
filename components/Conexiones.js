'use client';
import { useState, useTransition } from 'react';
import { CONECTORES, ESTADOS, porId } from '@/lib/conectores';
import { agregarConexion, cambiarConexion, quitarConexion } from '@/lib/acciones';

function Logo({ c, grande }) {
  return <span className={`logo-con${grande ? ' g' : ''}`} style={{ background: c.color, color: c.tinta || '#fff' }}>{c.letra}</span>;
}

export default function Conexiones({ cliente, conexiones, sincronizado }) {
  const [abierto, setAbierto] = useState(false);
  const [elegido, setElegido] = useState(null);
  const [valor, setValor] = useState('');
  const [aviso, setAviso] = useState('');
  const [pend, start] = useTransition();
  const tiene = new Set(conexiones.map((x) => x.id));
  const libres = CONECTORES.filter((c) => !tiene.has(c.id));
  const pendientes = conexiones.filter((x) => x.estado !== 'activa').map((x) => porId(x.id)).filter(Boolean);

  const correr = (fn) => start(async () => {
    const r = await fn();
    setAviso(r && r.motivo === 'sin-token' ? 'Guardado en la app. Falta el permiso de GitHub para que la sincronización diaria lo vea.' : '');
  });

  function confirmar() {
    if (!elegido) return;
    correr(() => agregarConexion(cliente.id, elegido.id, valor));
    setAbierto(false); setElegido(null); setValor('');
  }

  async function copiarMensaje() {
    const txt = [
      `Hola! Para arrancar con ${cliente.nombre} necesito que me des acceso a:`,
      ...pendientes.map((c, i) => `${i + 1}. ${c.nombre}: ${c.acceso}`),
      'Con eso ya puedo ver tus números todos los días. Cualquier duda te ayudo por acá.',
    ].join('\n\n');
    try { await navigator.clipboard.writeText(txt); setAviso('Mensaje copiado. Pegalo en el WhatsApp del cliente.'); }
    catch { setAviso('No pude copiar el mensaje.'); }
  }

  return (
    <section className="card">
      <div className="cab">
        <div><h2>🔌 Conexiones</h2><p className="mut chico">{sincronizado ? `Últimos datos: ${new Date(sincronizado).toLocaleString('es-AR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'America/Argentina/Buenos_Aires' })}` : 'Se actualizan solas todas las mañanas'}</p></div>
        {!abierto && libres.length > 0 && <button className="btn chico" onClick={() => setAbierto(true)}>+ Agregar</button>}
      </div>

      {conexiones.length === 0 && !abierto && <p className="vacio">Esta marca todavía no tiene conexiones. Agregá las que use.</p>}

      {conexiones.map((x) => {
        const c = porId(x.id); if (!c) return null;
        const e = ESTADOS[x.estado] || ESTADOS.pendiente;
        return (
          <div className="con" key={x.id}>
            <Logo c={c} />
            <div className="con-t">
              <b>{c.nombre}</b>
              <small className="mut">{x.valor || c.trae}</small>
              {x.nota && <small className="mut">{x.nota}</small>}
            </div>
            <span className={`chip ${e.clase}`}>{e.txt}</span>
            <details className="menu">
              <summary aria-label="Opciones">⋯</summary>
              <div>
                {x.estado !== 'activa' && <button onClick={() => correr(() => cambiarConexion(cliente.id, x.id, 'activa'))}>Ya me dio acceso</button>}
                {x.estado === 'activa' && <button onClick={() => correr(() => cambiarConexion(cliente.id, x.id, 'pendiente'))}>Marcar como pendiente</button>}
                <button className="rojo" onClick={() => correr(() => quitarConexion(cliente.id, x.id))}>Quitar</button>
              </div>
            </details>
          </div>
        );
      })}

      {pendientes.length > 0 && !abierto && (
        <button className="btn sec2 chico" style={{ marginTop: 12 }} onClick={copiarMensaje}>Copiar mensaje para pedirle los accesos</button>
      )}

      {abierto && (
        <div className="nueva">
          {!elegido ? (
            <>
              <p className="chico" style={{ fontWeight: 600, marginBottom: 10 }}>¿Qué usa esta marca?</p>
              <div className="cat">
                {libres.map((c) => (
                  <button key={c.id} className="cat-i" onClick={() => setElegido(c)}>
                    <Logo c={c} grande /><b>{c.nombre}</b><small>{c.trae}</small>
                  </button>
                ))}
              </div>
              <button className="btn sec2 chico" style={{ marginTop: 12 }} onClick={() => setAbierto(false)}>Cancelar</button>
            </>
          ) : (
            <div className="paso">
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}><Logo c={elegido} grande /><div><b>{elegido.nombre}</b><p className="mut chico">{elegido.trae}</p></div></div>
              <label className="campo" style={{ marginTop: 14 }}>{elegido.campo}
                <input type="text" value={valor} onChange={(e) => setValor(e.target.value)} placeholder={elegido.ejemplo} style={{ fontWeight: 400 }} />
              </label>
              <div className="instr"><b>Qué tiene que hacer el cliente</b><p>{elegido.acceso}</p></div>
              <div className="esc" style={{ marginTop: 14 }}>
                <button className="btn" onClick={confirmar} disabled={pend}>Agregar</button>
                <button className="btn sec2" onClick={() => setElegido(null)}>Volver</button>
              </div>
            </div>
          )}
        </div>
      )}
      {aviso && <p className="aviso">{aviso}</p>}
    </section>
  );
}
