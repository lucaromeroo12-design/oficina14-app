'use client';
import { useMemo, useState, useTransition } from 'react';
import { Proyeccion } from './Graficos';
import { plata } from '@/lib/formato';
import { guardarAuditoria } from '@/lib/acciones';

const ESC = [
  { k: 'c1', nombre: 'Conservador', f: 0.5 },
  { k: 'c2', nombre: 'Probable', f: 1 },
  { k: 'c3', nombre: 'Optimista', f: 1.6 },
];

export default function Auditoria({ inicial }) {
  const [d, setD] = useState(inicial || { marca: '', ventas: 3000000, inversion: 600000, ritmo: 6, acciones: ['', '', ''] });
  const [estado, setEstado] = useState('');
  const [pend, start] = useTransition();
  const set = (k, v) => setD((x) => ({ ...x, [k]: v }));

  const series = useMemo(() => ESC.map((e) => {
    const g = (d.ritmo * e.f) / 100;
    return { nombre: e.nombre, clase: e.k, valores: Array.from({ length: 13 }, (_, i) => Number(d.ventas || 0) * Math.pow(1 + g, i)) };
  }), [d.ventas, d.ritmo]);

  const retorno = d.inversion > 0 ? d.ventas / d.inversion : null;
  const extraAnio = (s) => s.valores.slice(1).reduce((a, v) => a + v - d.ventas, 0);

  const resumen = () => {
    const p = series[1].valores;
    const lineas = [
      `Auditoría Oficina 14 · ${d.marca || 'tu marca'}`,
      `Hoy: vendés ${plata(d.ventas)} por mes${retorno ? ` y por cada $1 en anuncios volvés $${retorno.toFixed(1).replace('.', ',')}` : ''}.`,
      `Escenario probable si trabajamos juntos: ${plata(p[3])}/mes a los 3 meses, ${plata(p[6])} a los 6 y ${plata(p[12])} al año.`,
      d.acciones.filter(Boolean).length ? `Lo primero que haríamos:\n${d.acciones.filter(Boolean).map((a) => `• ${a}`).join('\n')}` : '',
      'Es una proyección, no una promesa: depende del producto, el stock y la inversión.',
    ];
    return lineas.filter(Boolean).join('\n\n');
  };

  async function copiar() {
    try { await navigator.clipboard.writeText(resumen()); setEstado('Copiado. Pegalo en WhatsApp o en el mail.'); }
    catch { setEstado('No pude copiar; seleccioná el texto a mano.'); }
  }

  function guardar() {
    start(async () => { const id = await guardarAuditoria({ ...d, id: d.id }); setD((x) => ({ ...x, id })); setEstado('Guardada ✓'); });
  }

  return (
    <div className="aud">
      <div className="card">
        <h2 style={{ marginBottom: 16 }}>Datos de hoy</h2>
        <label className="campo">Marca<input type="text" value={d.marca} onChange={(e) => set('marca', e.target.value)} placeholder="Ej: Tienda Sol" /></label>
        <label className="campo">¿Cuánto vende por mes? ($)<input type="number" min="0" value={d.ventas} onChange={(e) => set('ventas', Number(e.target.value))} /></label>
        <label className="campo">¿Cuánto invierte en anuncios por mes? ($)<input type="number" min="0" value={d.inversion} onChange={(e) => set('inversion', Number(e.target.value))} /></label>
        <label className="campo">
          <span className="val">Mejora mensual esperada <b>{d.ritmo}%</b></span>
          <input type="range" min="1" max="20" value={d.ritmo} onChange={(e) => set('ritmo', Number(e.target.value))} />
          <span className="mut chico" style={{ fontWeight: 400 }}>Usá un número prudente. Lo podés mover en la llamada.</span>
        </label>
        <div className="campo">Lo primero que haríamos
          {d.acciones.map((a, i) => (
            <input key={i} type="text" value={a} placeholder={['Ej: cambiar los anuncios que gastan sin vender', 'Ej: responder los mensajes en menos de 1 hora', 'Ej: 3 videos por semana con el producto en uso'][i]}
              onChange={(e) => set('acciones', d.acciones.map((x, j) => (j === i ? e.target.value : x)))} style={{ fontWeight: 400, fontSize: 15 }} />
          ))}
        </div>
        <div className="esc">
          <button className="btn" onClick={guardar} disabled={pend}>{pend ? 'Guardando…' : 'Guardar'}</button>
          <button className="btn sec2" onClick={copiar}>Copiar resumen</button>
        </div>
        {estado && <p className="aviso">{estado}</p>}
      </div>

      <div>
        <div className="card">
          <div className="cab">
            <div><h2>{d.marca ? `A dónde puede llegar ${d.marca}` : 'A dónde puede llegar'}</h2><p className="mut chico">Ventas por mes en los próximos 12 meses</p></div>
          </div>
          <Proyeccion series={series} />
          <div className="leyenda">
            {ESC.map((e) => <span key={e.k}><i style={{ background: e.k === 'c1' ? '#a7aac4' : e.k === 'c2' ? 'var(--brand)' : 'var(--ok)' }} />{e.nombre}</span>)}
          </div>
        </div>
        <div className="card" style={{ overflowX: 'auto' }}>
          <table className="tabla">
            <thead><tr><th>Escenario</th><th>3 meses</th><th>6 meses</th><th>1 año</th><th>Extra en el año</th></tr></thead>
            <tbody>
              <tr><td>Hoy</td><td colSpan="3" className="mut">{plata(d.ventas)} por mes</td><td>—</td></tr>
              {series.map((s) => (
                <tr key={s.nombre}><td><b>{s.nombre}</b></td><td>{plata(s.valores[3])}</td><td>{plata(s.valores[6])}</td><td>{plata(s.valores[12])}</td><td><b>+{plata(extraAnio(s))}</b></td></tr>
              ))}
            </tbody>
          </table>
          <p className="aviso">Es una proyección para conversar, no una promesa. Depende del producto, el stock, la inversión y el mercado.</p>
        </div>
      </div>
    </div>
  );
}
