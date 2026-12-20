'use client';
import { useState, useTransition } from 'react';
import { decidirContenido } from '@/lib/acciones';

const TIPO = { reel: 'Reel', carrusel: 'Carrusel', historias: 'Historias', historia: 'Historia', post: 'Posteo' };
const OBJ = { auditoria: 'Para auditorías', vivo: 'Para el vivo' };

function cuando(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleString('es-AR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'America/Argentina/Buenos_Aires' });
}

export default function Pieza({ p }) {
  const [i, setI] = useState(0);
  const [estado, setEstado] = useState(p.estado);
  const [modo, setModo] = useState(null);
  const [coment, setComent] = useState('');
  const [verTexto, setVerTexto] = useState(false);
  const [pend, start] = useTransition();
  const arch = p.archivos || [];
  const actual = arch[i] || p.portada;
  const esVideo = /\.mp4$/i.test(actual || '');
  const vertical = p.tipo === 'reel' || p.tipo?.startsWith('historia');

  const decidir = (d, c = '') => start(async () => { const r = await decidirContenido(p.id, d, c); if (r?.ok) { setEstado(d); setModo(null); } });

  return (
    <article className="card pieza">
      <div className="pz-top"><span className="chip">{TIPO[p.tipo] || p.tipo}</span>{p.objetivo && <span className="chip gris">{OBJ[p.objetivo] || p.objetivo}</span>}</div>
      <div className={`pz-media${vertical ? ' v' : ''}`}>
        {esVideo
          ? <video src={actual} poster={p.portada} controls playsInline preload="none" />
          : <img src={actual} alt={p.titulo} loading="lazy" />}
        {arch.length > 1 && (
          <>
            <button className="pz-nav l" onClick={() => setI((i - 1 + arch.length) % arch.length)} aria-label="Anterior">‹</button>
            <button className="pz-nav r" onClick={() => setI((i + 1) % arch.length)} aria-label="Siguiente">›</button>
            <div className="pz-dots">{arch.map((_, k) => <i key={k} className={k === i ? 'on' : ''} />)}</div>
          </>
        )}
      </div>
      <h3 style={{ marginTop: 14 }}>{p.titulo}</h3>
      <p className="mut chico">{estado === 'publicado' ? `Publicado ${cuando(p.publicadoEn)}` : `Se publica ${cuando(p.publicarEl)}`}</p>
      {p.notas && <p className="chico" style={{ marginTop: 8 }}>{p.notas}</p>}
      {p.caption && (
        <div style={{ marginTop: 10 }}>
          <button className="lnk" onClick={() => setVerTexto(!verTexto)}>{verTexto ? 'Ocultar texto' : 'Ver el texto de la publicación'}</button>
          {verTexto && <p className="pz-cap">{p.caption}</p>}
        </div>
      )}
      {p.permalink && <a className="lnk" href={p.permalink} target="_blank" rel="noreferrer">Ver en Instagram →</a>}
      {p.comentario && estado === 'cambios' && <p className="aviso">Pediste: {p.comentario}</p>}

      {estado === 'pendiente' && !modo && (
        <div className="acc" style={{ marginTop: 14 }}>
          <button className="btn no" disabled={pend} onClick={() => decidir('descartado')}>No</button>
          <button className="btn no" disabled={pend} onClick={() => setModo('cambios')}>Cambios</button>
          <button className="btn si" disabled={pend} onClick={() => decidir('aprobado')}>Sí, publicar</button>
        </div>
      )}
      {modo === 'cambios' && (
        <div className="f" style={{ display: 'grid', gap: 10, marginTop: 12 }}>
          <textarea value={coment} onChange={(e) => setComent(e.target.value)} placeholder="Qué cambiarías (ej: más corto, otro gancho, sin el precio)" style={{ font: '15px var(--f-b)', padding: 11, border: '1px solid var(--line)', borderRadius: 12, minHeight: 80 }} />
          <div className="esc"><button className="btn" disabled={pend || !coment.trim()} onClick={() => decidir('cambios', coment)}>Pedir cambios</button><button className="btn sec2" onClick={() => setModo(null)}>Volver</button></div>
        </div>
      )}
      {(estado === 'aprobado' || estado === 'cambios' || estado === 'descartado') && (
        <button className="lnk" style={{ marginTop: 12 }} disabled={pend} onClick={() => decidir('pendiente')}>Deshacer</button>
      )}
    </article>
  );
}
