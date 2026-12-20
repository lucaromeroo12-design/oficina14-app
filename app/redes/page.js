import { todos } from '@/lib/store';
import { contenidoRepo } from '@/lib/sync';
import Pieza from '@/components/Pieza';

export const dynamic = 'force-dynamic';

const GRUPOS = [
  ['pendiente', 'Para aprobar', 'Mirá cada pieza y decidí. Lo que apruebes se publica en @oficina14.ia.'],
  ['aprobado', 'Aprobado, por publicar', 'Se publica en el horario sugerido.'],
  ['publicado', 'Publicado', ''],
  ['cambios', 'Con cambios pedidos', 'El estudio los rehace y vuelven a Para aprobar.'],
  ['descartado', 'Descartado', ''],
];

export default async function Redes() {
  const [repo, decisiones] = await Promise.all([contenidoRepo(), todos('contenido')]);
  const dec = new Map(decisiones.map((d) => [d.id, d]));
  const piezas = repo.map((p) => ({ ...p, ...(dec.get(p.id) || {}), estado: dec.get(p.id)?.estado || p.estado || 'pendiente' }))
    .sort((a, b) => String(a.publicarEl).localeCompare(String(b.publicarEl)));
  const pend = piezas.filter((p) => p.estado === 'pendiente').length;
  return (
    <>
      <div className="hola">
        <div>
          <h1>Contenido</h1>
          <p className="mut">{pend ? `${pend} ${pend === 1 ? 'pieza espera' : 'piezas esperan'} tu OK.` : 'No hay nada esperando tu OK.'} Objetivo: pedidos de auditoría y gente al vivo de los martes.</p>
        </div>
      </div>
      {GRUPOS.map(([k, t, d]) => {
        const lista = piezas.filter((p) => p.estado === k);
        if (!lista.length) return null;
        return (
          <section key={k} className="sec">
            <div className="cab"><div><h2>{t}</h2>{d && <p className="mut chico">{d}</p>}</div><span className="chip gris">{lista.length}</span></div>
            <div className="grid g3" style={{ alignItems: 'start' }}>
              {lista.map((p) => <Pieza key={p.id} p={p} />)}
            </div>
          </section>
        );
      })}
      {!piezas.length && <div className="card vacio">Todavía no hay piezas. El estudio produce contenido nuevo cada día.</div>}
    </>
  );
}
