import { notFound } from 'next/navigation';
import { todos } from '@/lib/store';
import { clientePorToken } from '@/lib/panel';
import { clienteCompleto, propuestasSync } from '@/lib/sync';
import { decidirCliente } from '@/lib/acciones';
import { Barras } from '@/components/Graficos';
import Anuncios from '@/components/Anuncios';
import { plata, numero, mesCorto, fecha, resumenMetricas } from '@/lib/formato';

export const dynamic = 'force-dynamic';
export const metadata = { robots: { index: false, follow: false } };

export default async function Panel({ params }) {
  const { token } = await params;
  const base = await clientePorToken(token);
  if (!base) notFound();
  const c = await clienteCompleto(base);
  const [propApp, propSync, bitacora] = await Promise.all([todos('propuestas'), propuestasSync(), todos('bitacora')]);
  const decididas = new Map(propApp.map((p) => [p.id, p]));
  const propias = [...propApp, ...propSync.filter((p) => !decididas.has(p.id)).map((p) => ({ estado: 'pendiente', ...p }))]
    .filter((p) => p.cliente === c.id);
  const pendientes = propias.filter((p) => p.estado === 'pendiente');
  const hechos = bitacora.filter((b) => b.cliente === c.id).reverse().slice(0, 8);
  const m = c.metricas || [];
  const r = resumenMetricas(m);
  const ult = m[m.length - 1], ant = m[m.length - 2];
  const varMes = ult && ant && ant.facturacion ? Math.round(((ult.facturacion - ant.facturacion) / ant.facturacion) * 100) : null;

  return (
    <>
      <div className="pc-top">
        <div>
          <h1>{c.nombre}</h1>
          <p className="mut">Tu panel · {c.sincronizado ? `datos al ${fecha(c.sincronizado)}` : 'se actualiza todas las mañanas'}</p>
        </div>
        <div className="pc-by"><span>14</span>Operado por Oficina 14</div>
      </div>

      {m.length > 0 && (
        <>
          <div className="grid g4">
            <div className="kpi dest"><small>Vendido en {ult ? mesCorto(ult.mes) : 'el mes'}{ult?.nota ? ` (${ult.nota})` : ''}</small><b>{plata(ult?.facturacion)}</b>{varMes != null && <small className={varMes >= 0 ? 'up' : 'down'}>{varMes >= 0 ? '▲' : '▼'} {Math.abs(varMes)}% vs {mesCorto(ant.mes)}</small>}</div>
            <div className="kpi"><small>Ventas en {ult ? mesCorto(ult.mes) : 'el mes'}</small><b>{numero(ult?.ventas)}</b></div>
            <div className="kpi"><small>Vendido en total</small><b>{plata(r.fact)}</b></div>
            <div className="kpi"><small>Por cada $1 en anuncios</small><b>{r.retorno ? `$${numero(r.retorno, 1)}` : '—'}</b></div>
          </div>
          <section className="card sec">
            <div className="cab"><h2>Tus ventas por mes</h2></div>
            <Barras datos={m} linea={m.some((x) => x.inversion) ? 'inversion' : null} />
            <div className="leyenda">
              <span><i style={{ background: 'var(--brand)' }} />Lo que vendiste</span>
              {m.some((x) => x.inversion) && <span><i style={{ background: 'var(--warn)' }} />Lo que invertiste en anuncios</span>}
            </div>
          </section>
        </>
      )}

      <Anuncios datos={c.anuncios} cliente />

      <div className="grid g2 sec" style={{ alignItems: 'start' }}>
        <section>
          <div className="cab"><h2>Para que decidas</h2>{pendientes.length > 0 && <span className="chip gris">{pendientes.length}</span>}</div>
          {pendientes.length ? pendientes.map((p) => (
            <article className="prop" key={p.id} style={{ marginBottom: 14 }}>
              <h3 style={{ marginTop: 0 }}>{p.titulo}</h3>
              {p.problema && <div className="fila"><span>Por qué</span><p>{p.problema}</p></div>}
              {p.solucion && <div className="fila"><span>Qué hacemos</span><p>{p.solucion}</p></div>}
              {p.impacto && <div className="fila"><span>Qué esperamos</span><p><b>{p.impacto}</b></p></div>}
              <form action={decidirCliente} className="acc">
                <input type="hidden" name="t" value={token} />
                <input type="hidden" name="id" value={p.id} />
                <button className="btn no" name="decision" value="descartada">No</button>
                <button className="btn no" name="decision" value="despues">Después</button>
                <button className="btn si" name="decision" value="aprobada">Sí, dale</button>
              </form>
            </article>
          )) : <div className="card vacio">No hay nada para decidir. Cuando tengamos una propuesta para tu marca, aparece acá.</div>}
        </section>
        <section>
          <div className="cab"><h2>Lo que estamos haciendo</h2></div>
          <div className="card">
            {hechos.length ? hechos.map((b) => (
              <div className="hecho" key={b.id}>
                <span className="d">{fecha(b.fecha)}</span>
                <div style={{ minWidth: 0 }}><p>{b.titulo}</p>{b.medirEl && <small className="mut">Medimos el {fecha(b.medirEl)}</small>}</div>
              </div>
            )) : <p className="vacio">Acá vas a ver cada cosa que hacemos por tu marca.</p>}
          </div>
        </section>
      </div>
      <p className="aviso" style={{ textAlign: 'center', marginTop: 28 }}>Panel privado de {c.nombre}. No compartas este link.</p>
    </>
  );
}
