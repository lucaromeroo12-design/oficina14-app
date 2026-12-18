'use client';
import { useState } from 'react';
import { Barras } from './Graficos';

const SEM = {
  ganador: { txt: 'Funciona', clase: 'ok', ico: '●' },
  medio: { txt: 'Regular', clase: '', ico: '●' },
  fatigado: { txt: 'Cansado', clase: 'warn', ico: '●' },
  datos: { txt: 'Probando', clase: 'gris', ico: '●' },
  perdedor: { txt: 'No vende', clase: 'bad', ico: '●' },
};
const FILTROS = [
  ['todos', 'Todos'], ['ganador', 'Funcionan'], ['revisar', 'Para revisar'], ['activos', 'Activos'],
];

function suma(lista, k) { return lista.reduce((s, x) => s + (x[k] || 0), 0); }

export default function Anuncios({ datos, cliente = false }) {
  const [filtro, setFiltro] = useState('todos');
  const [verTodos, setVerTodos] = useState(false);
  if (!datos) return null;
  const mon = datos.moneda || 'ARS';
  const pref = mon === 'ARS' ? '$' : 'US$';
  const plata = (n) => (n == null ? '—' : `${pref}${Number(n).toLocaleString('es-AR', { maximumFractionDigits: n < 100 ? 1 : 0 })}`);
  const d = datos.diario || [];
  const u = d.slice(-7), p = d.slice(-14, -7);
  const k = (L) => { const g = suma(L, 'gasto'), c = suma(L, 'compras'), v = suma(L, 'valor'); return { g, c, v, cv: c ? g / c : null, r: g ? v / g : null }; };
  const a = k(u), b = k(p);
  const delta = (x, y, menos, neutro) => {
    if (!y || x == null || y == null) return null;
    const pc = Math.round(((x - y) / y) * 100);
    const bueno = menos ? pc <= 0 : pc >= 0;
    return <small className={neutro ? 'neu' : bueno ? 'up' : 'down'}>{pc >= 0 ? '▲' : '▼'} {Math.abs(pc)}% vs semana anterior</small>;
  };
  const lista = [...(datos.lista || [])].sort((x, y) => y.gasto - x.gasto).filter((x) =>
    filtro === 'todos' ? true : filtro === 'revisar' ? ['perdedor', 'fatigado'].includes(x.semaforo) : filtro === 'activos' ? x.estado === 'ACTIVE' : x.semaforo === filtro);
  const visibles = verTodos ? lista : lista.slice(0, 8);
  const dia = (f) => `${Number(f.slice(8))}/${Number(f.slice(5, 7))}`;
  const an = datos.analisis;

  return (
    <section className="card sec">
      <div className="cab">
        <div><h2>📣 Anuncios</h2><p className="mut chico">Últimos 7 días{datos.periodo ? ` (${dia(datos.periodo.desde)} al ${dia(datos.periodo.hasta)})` : ''} · {datos.fuente || 'Meta Ads'} · montos en {mon === 'USD' ? 'dólares' : 'pesos'}</p></div>
      </div>

      <div className="grid g4">
        <div className="kpi dest"><small>Invertido</small><b>{plata(a.g)}</b>{delta(a.g, b.g, false, true)}</div>
        <div className="kpi"><small>Ventas por anuncios</small><b>{a.c.toLocaleString('es-AR')}</b>{delta(a.c, b.c)}</div>
        <div className="kpi"><small>Cuánto cuesta cada venta</small><b>{plata(a.cv)}</b>{delta(a.cv, b.cv, true)}</div>
        <div className="kpi"><small>Por cada {pref}1 invertido</small><b>{a.r ? `${pref}${a.r.toFixed(1).replace('.', ',')}` : '—'}</b>{delta(a.r, b.r)}</div>
      </div>

      {an && (
        <div className="analisis">
          <p className="tit">{an.titular}</p>
          <div className="grid g3">
            {an.bien?.length > 0 && <div><b className="ok-t">Lo que funciona</b><ul>{an.bien.map((t, i) => <li key={i}>{t}</li>)}</ul></div>}
            {an.mal?.length > 0 && <div><b className="bad-t">Lo que hay que mirar</b><ul>{an.mal.map((t, i) => <li key={i}>{t}</li>)}</ul></div>}
            {an.proximos?.length > 0 && <div><b className="br-t">{cliente ? 'Lo que vamos a hacer' : 'Próximos pasos'}</b><ul>{an.proximos.map((t, i) => <li key={i}>{t}</li>)}</ul></div>}
          </div>
        </div>
      )}

      {d.length > 0 && (
        <div style={{ marginTop: 18 }}>
          <p className="chico" style={{ fontWeight: 600, marginBottom: 6 }}>Ventas generadas por día (últimos {d.length} días)</p>
          <Barras datos={d} valor="valor" linea="gasto" clave="fecha" etiqueta={(x) => dia(x.fecha)} fmt={plata} cadaN={5} alto={220} />
          <div className="leyenda"><span><i style={{ background: 'var(--brand)' }} />Lo que vendieron los anuncios</span><span><i style={{ background: 'var(--warn)' }} />Lo que se invirtió</span></div>
        </div>
      )}

      {(datos.lista || []).length > 0 && (
        <div style={{ marginTop: 20 }}>
          <div className="cab" style={{ marginBottom: 8 }}>
            <p className="chico" style={{ fontWeight: 600 }}>Cada anuncio</p>
            <div className="seg">{FILTROS.map(([id, t]) => <button key={id} className={filtro === id ? 'on' : ''} onClick={() => setFiltro(id)}>{t}</button>)}</div>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="tabla ads">
              <thead><tr><th>Anuncio</th><th>Estado</th><th>Invertido</th><th className="mo">Ventas</th><th className="mo">Costo por venta</th><th>Vuelve por {pref}1</th></tr></thead>
              <tbody>
                {visibles.map((x) => { const s = SEM[x.semaforo] || SEM.medio; return (
                  <tr key={x.id}>
                    <td><span className="an-n" title={x.nombre}>{x.nombre}</span>{x.estado !== 'ACTIVE' && <small className="mut"> · pausado</small>}</td>
                    <td><span className={`chip ${s.clase}`}>{s.txt}</span></td>
                    <td>{plata(x.gasto)}</td><td className="mo">{x.compras}</td><td className="mo">{plata(x.costoVenta)}</td>
                    <td><b>{x.retorno ? `${pref}${x.retorno.toFixed(1).replace('.', ',')}` : '—'}</b></td>
                  </tr>); })}
                {visibles.length === 0 && <tr><td colSpan="6" className="mut">No hay anuncios en este filtro.</td></tr>}
              </tbody>
            </table>
          </div>
          {lista.length > 8 && <button className="btn sec2 chico" style={{ marginTop: 10 }} onClick={() => setVerTodos(!verTodos)}>{verTodos ? 'Ver menos' : `Ver los ${lista.length}`}</button>}
          <p className="aviso">Funciona: vuelve 5 o más por cada 1 invertido, con 2 ventas o más. No vende: invirtió {pref}20 o más sin ventas, o vuelve menos de 2. Probando: todavía gastó poco para saber.</p>
        </div>
      )}
    </section>
  );
}
