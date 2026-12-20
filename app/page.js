import Link from 'next/link';
import { todos } from '@/lib/store';
import { decidir } from '@/lib/acciones';
import { Barras } from '@/components/Graficos';
import { plata, fecha, resumenMetricas } from '@/lib/formato';
import { propuestasSync, clienteCompleto, contenidoRepo } from '@/lib/sync';

export const dynamic = 'force-dynamic';

export default async function Inicio() {
  const [clientesBase, propuestasApp, bitacora, vivos, nuevas] = await Promise.all([todos('clientes'), todos('propuestas'), todos('bitacora'), todos('vivos'), propuestasSync()]);
  const clientes = await Promise.all(clientesBase.map(clienteCompleto));
  const [repoC, decC] = await Promise.all([contenidoRepo(), todos('contenido')]);
  const contPend = repoC.filter((p) => !decC.find((d) => d.id === p.id && d.estado !== 'pendiente')).length;
  // Las propuestas que trae el comité se suman; si ya se decidieron en la app, manda la app.
  const decididas = new Map(propuestasApp.map((p) => [p.id, p]));
  const propuestas = [...propuestasApp, ...nuevas.filter((p) => !decididas.has(p.id)).map((p) => ({ estado: 'pendiente', ...p }))];
  const pendientes = propuestas.filter((p) => p.estado === 'pendiente');
  const actual = pendientes[0];
  const nombre = (id) => clientes.find((c) => c.id === id)?.nombre || '';
  const mesActual = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' }).slice(0, 7);
  const nuevosMes = clientes.filter((c) => c.tipo === 'cliente' && (c.creado || '').slice(0, 7) === mesActual).length;
  const proximo = vivos.filter((v) => new Date(v.fecha) > new Date()).sort((a, b) => a.fecha.localeCompare(b.fecha))[0];
  const caso = clientes.find((c) => c.id === 'club-whisky');
  const r = resumenMetricas(caso?.metricas);
  const hora = Number(new Date().toLocaleString('en-US', { hour: 'numeric', hour12: false, timeZone: 'America/Argentina/Buenos_Aires' }));
  const saludo = hora < 13 ? 'Buen día' : hora < 20 ? 'Buenas tardes' : 'Buenas noches';

  return (
    <>
      <div className="hola">
        <div>
          <h1>{saludo}, Luca</h1>
          <p className="mut">{pendientes.length ? `Tenés ${pendientes.length} ${pendientes.length === 1 ? 'propuesta' : 'propuestas'} para decidir. Te lleva 1 minuto.` : 'No hay nada esperando tu OK. 🙌'}</p>
          {contPend > 0 && <p style={{ marginTop: 8 }}><Link href="/redes" className="lnk">▶ {contPend} {contPend === 1 ? 'pieza de contenido espera' : 'piezas de contenido esperan'} tu OK →</Link></p>}
        </div>
      </div>

      <div className="grid g4">
        <div className="kpi dest"><small>Lugares libres este mes</small><b>{Math.max(0, 3 - nuevosMes)} de 3</b></div>
        <div className="kpi"><small>Clientes</small><b>{clientes.length}</b></div>
        <div className="kpi"><small>Para decidir</small><b>{pendientes.length}</b></div>
        <div className="kpi"><small>Próximo vivo</small><b>{proximo ? `Mar ${fecha(proximo.fecha, true)}` : '—'}</b></div>
      </div>

      <div className="grid g2 sec" style={{ alignItems: 'start' }}>
        <section>
          <div className="cab"><h2>Para decidir</h2>{pendientes.length > 1 && <span className="chip gris">1 de {pendientes.length}</span>}</div>
          {actual ? (
            <article className="prop">
              <span className="chip">{nombre(actual.cliente)}</span>
              <h3>{actual.titulo}</h3>
              <div className="fila"><span>El problema</span><p>{actual.problema}</p></div>
              <div className="fila"><span>Qué hacemos</span><p>{actual.solucion}</p></div>
              <div className="fila"><span>Qué esperamos</span><p><b>{actual.impacto}</b></p></div>
              <p className="cont">{actual.quien === 'humano' ? '👤 Esto lo hacés vos.' : '🤖 Esto lo hace la IA.'} Lo medimos a los {actual.impactoDias || 7} días.</p>
              <form action={decidir} className="acc">
                <input type="hidden" name="id" value={actual.id} />
                <button className="btn no" name="decision" value="descartada">No</button>
                <button className="btn no" name="decision" value="despues">Después</button>
                <button className="btn si" name="decision" value="aprobada">Sí, dale</button>
              </form>
            </article>
          ) : (
            <div className="card vacio">Todo decidido. El comité trae ideas nuevas cada mañana de lunes a viernes.</div>
          )}
        </section>

        <section>
          <div className="cab"><h2>Lo que está en marcha</h2></div>
          <div className="card">
            {bitacora.length ? [...bitacora].reverse().slice(0, 6).map((b) => (
              <div className="hecho" key={b.id}>
                <span className="d">{fecha(b.fecha)}</span>
                <div style={{ minWidth: 0 }}>
                  <p>{b.titulo}</p>
                  {b.medirEl && <small className="mut">Medimos el {fecha(b.medirEl)}</small>}
                </div>
              </div>
            )) : <p className="vacio">Acá vas a ver lo que aprobaste y cuándo lo medimos.</p>}
          </div>
        </section>
      </div>

      {caso && (
        <section className="card sec">
          <div className="cab">
            <div><h2>Caso real: Club Whisky</h2><p className="mut chico">Ventas por mes desde abril de 2026 · datos de Escalafy</p></div>
            <Link href="/clientes/club-whisky" className="btn sec2 chico">Ver el caso →</Link>
          </div>
          <Barras datos={caso.metricas} />
          <div className="grid g3" style={{ marginTop: 14 }}>
            <div className="kpi"><small>Vendido en total</small><b>{plata(r.fact)}</b></div>
            <div className="kpi"><small>Ventas</small><b>{r.ventas.toLocaleString('es-AR')}</b></div>
            <div className="kpi"><small>Por cada $1 en anuncios</small><b>${r.retorno?.toFixed(1).replace('.', ',')}</b></div>
          </div>
        </section>
      )}
    </>
  );
}
