import Link from 'next/link';
import { notFound } from 'next/navigation';
import { uno, todos } from '@/lib/store';
import { guardarCerebro, sumarMes } from '@/lib/acciones';
import { Barras } from '@/components/Graficos';
import Conexiones from '@/components/Conexiones';
import Anuncios from '@/components/Anuncios';
import PanelCliente from '@/components/PanelCliente';
import { clienteCompleto } from '@/lib/sync';
import { plata, numero, mesCorto, fecha, resumenMetricas } from '@/lib/formato';

export const dynamic = 'force-dynamic';

const CAMPOS = [
  ['quienes', 'Quiénes son'],
  ['oferta', 'Qué venden y a cuánto'],
  ['objetivos', 'Qué quieren lograr'],
  ['tono', 'Cómo hablan'],
];

export default async function Cliente({ params }) {
  const { id } = await params;
  const base = await uno('clientes', id);
  if (!base) notFound();
  const c = await clienteCompleto(base);
  const propuestas = (await todos('propuestas')).filter((p) => p.cliente === id);
  const m = c.metricas || [];
  const r = resumenMetricas(m);
  const cb = c.cerebro || {};

  return (
    <>
      <p className="chico"><Link href="/clientes" className="mut">← Clientes</Link></p>
      <div className="hola" style={{ marginTop: 8 }}>
        <div><h1>{c.nombre}</h1><p className="mut">{c.rubro}{c.plan && c.plan !== '—' ? ` · Plan ${c.plan}` : ''}</p></div>
        <span className={`chip ${c.estado === 'activo' ? 'ok' : 'warn'}`}>{c.estado}</span>
      </div>

      {m.length > 0 && (
        <>
          <div className="grid g4">
            <div className="kpi dest"><small>Vendido en total</small><b>{plata(r.fact)}</b></div>
            <div className="kpi"><small>Ventas</small><b>{numero(r.ventas)}</b></div>
            <div className="kpi"><small>Mejor mes</small><b>{r.mejor ? mesCorto(r.mejor.mes) : '—'}</b></div>
            <div className="kpi"><small>Por cada $1 en anuncios</small><b>{r.retorno ? `$${numero(r.retorno, 1)}` : '—'}</b></div>
          </div>
          <section className="card sec">
            <div className="cab"><h2>Ventas por mes</h2></div>
            <Barras datos={m} linea={m.some((x) => x.inversion) ? 'inversion' : null} />
            <div className="leyenda">
              <span><i style={{ background: 'var(--brand)' }} />Lo que vendió</span>
              {m.some((x) => x.inversion) && <span><i style={{ background: 'var(--warn)' }} />Lo que invirtió en anuncios</span>}
            </div>
          </section>
        </>
      )}

      <Anuncios datos={c.anuncios} />

      <div className="grid g2 sec" style={{ alignItems: 'start' }}>
        <section className="card cerebro">
          <div className="cab"><h2>🧠 Cerebro</h2><span className="mut chico">Lo que la IA sabe de esta marca</span></div>
          <dl>
            {CAMPOS.map(([k, t]) => (
              <div key={k}><dt>{t}</dt><dd>{cb[k] || <span className="mut">Falta completar</span>}</dd></div>
            ))}
          </dl>
          <details className="editar">
            <summary>✎ Editar o sumar una nota</summary>
            <form action={guardarCerebro} className="f">
              <input type="hidden" name="id" value={c.id} />
              {CAMPOS.map(([k, t]) => (
                <label key={k}>{t}<textarea name={k} defaultValue={cb[k] || ''} /></label>
              ))}
              <label>Nota nueva (opcional)<textarea name="nota" placeholder="Ej: en la llamada contó que en enero baja la venta" /></label>
              <button className="btn">Guardar</button>
            </form>
          </details>
        </section>

        <div>
          <PanelCliente id={c.id} nombre={c.nombre} token={base.panelToken || null} />
          <Conexiones cliente={{ id: c.id, nombre: c.nombre }} conexiones={c.conexiones || []} sincronizado={c.sincronizado} />
          <section className="card">
            <div className="cab"><h2>Notas</h2></div>
            {(cb.notas || []).length ? cb.notas.map((n, i) => (
              <div className="nota" key={i}><small>{fecha(n.fecha)}</small>{n.texto}</div>
            )) : <p className="vacio">Sin notas todavía.</p>}
          </section>

          <section className="card">
            <div className="cab"><h2>Propuestas</h2></div>
            {propuestas.length ? propuestas.map((p) => (
              <div className="hecho" key={p.id}>
                <span className={`chip ${p.estado === 'aprobada' ? 'ok' : p.estado === 'pendiente' ? '' : 'gris'}`}>{p.estado}</span>
                <p style={{ minWidth: 0 }}>{p.titulo}</p>
              </div>
            )) : <p className="vacio">El comité todavía no trajo propuestas para esta marca.</p>}
          </section>

          <section className="card">
            <details className="editar" style={{ marginTop: 0 }}>
              <summary>+ Cargar los números de un mes</summary>
              <form action={sumarMes} className="f">
                <input type="hidden" name="id" value={c.id} />
                <label>Mes<input type="month" name="mes" required /></label>
                <label>Lo que vendió ($)<input type="number" name="facturacion" min="0" required /></label>
                <label>Cantidad de ventas<input type="number" name="ventas" min="0" /></label>
                <label>Inversión en anuncios ($)<input type="number" name="inversion" min="0" /></label>
                <button className="btn">Guardar mes</button>
              </form>
            </details>
          </section>
        </div>
      </div>
    </>
  );
}
