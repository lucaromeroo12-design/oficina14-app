import Link from 'next/link';
import { todos } from '@/lib/store';
import { nuevoCliente } from '@/lib/acciones';
import { Mini } from '@/components/Graficos';
import { plata, resumenMetricas, mesCorto } from '@/lib/formato';
import { clienteCompleto } from '@/lib/sync';
import { porId } from '@/lib/conectores';

export const dynamic = 'force-dynamic';

export default async function Clientes() {
  const clientes = await Promise.all((await todos('clientes')).map(clienteCompleto));
  return (
    <>
      <div className="hola">
        <div>
          <h1>Clientes</h1>
          <p className="mut">Cada marca tiene su cerebro: lo que la IA sabe de ella y sus números.</p>
        </div>
      </div>
      <div className="grid g3">
        {clientes.map((c) => {
          const r = resumenMetricas(c.metricas);
          return (
            <Link href={`/clientes/${c.id}`} key={c.id} className="card cli">
              <div className="top">
                <div style={{ minWidth: 0 }}><h3>{c.nombre}</h3><p className="mut chico">{c.rubro}</p></div>
                <span className={`chip ${c.estado === 'activo' ? 'ok' : 'warn'}`}>{c.estado}</span>
              </div>
              <div className="num">
                <div>
                  <small className="mut">{r.ultimo ? `Vendido en ${mesCorto(r.ultimo.mes)}` : 'Sin números todavía'}</small>
                  <b style={{ display: 'block' }}>{r.ultimo ? plata(r.ultimo.facturacion) : '—'}</b>
                </div>
                <Mini valores={(c.metricas || []).map((m) => m.facturacion || 0)} />
              </div>
              {(c.conexiones || []).length > 0 && (
                <div className="conx">
                  {c.conexiones.map((x) => { const k = porId(x.id); return k && <span key={x.id} title={`${k.nombre}${x.estado !== 'activa' ? ' (esperando acceso)' : ''}`} className="logo-con" style={{ width: 26, height: 26, fontSize: 10, borderRadius: 8, background: k.color, color: k.tinta || '#fff', opacity: x.estado === 'activa' ? 1 : 0.35 }}>{k.letra}</span>; })}
                </div>
              )}
            </Link>
          );
        })}
        <div className="card">
          <h3>Sumar una marca</h3>
          <p className="mut chico">Entra con un cerebro vacío para completar en la primera llamada.</p>
          <form action={nuevoCliente} className="f">
            <label>Nombre<input name="nombre" required placeholder="Ej: La Nave Led" /></label>
            <label>Rubro<input name="rubro" placeholder="Ej: Iluminación" /></label>
            <label>Plan
              <select name="plan" defaultValue="Auditoría">
                <option>Auditoría</option><option>Alta</option><option>Pro</option><option>Total</option>
              </select>
            </label>
            <button className="btn">Crear cerebro</button>
          </form>
        </div>
      </div>
    </>
  );
}
