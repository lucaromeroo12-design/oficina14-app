import Link from 'next/link';
import { todos } from '@/lib/store';
import Auditoria from '@/components/Auditoria';
import { plata, fecha } from '@/lib/formato';

export const dynamic = 'force-dynamic';

export default async function PaginaAuditoria({ searchParams }) {
  const { id } = await searchParams;
  const auditorias = await todos('auditorias');
  const abierta = id ? auditorias.find((a) => a.id === id) : null;
  return (
    <>
      <div className="hola">
        <div>
          <h1>Auditoría con proyección</h1>
          <p className="mut">Completala en la llamada y mostrale al prospecto a dónde puede llegar.</p>
        </div>
        {abierta && <Link href="/auditoria" className="btn sec2 chico">+ Nueva</Link>}
      </div>
      <Auditoria key={abierta?.id || 'nueva'} inicial={abierta} />
      {auditorias.length > 0 && (
        <section className="card sec">
          <div className="cab"><h2>Auditorías guardadas</h2></div>
          {[...auditorias].reverse().map((a) => (
            <Link href={`/auditoria?id=${a.id}`} className="hecho" key={a.id}>
              <span className="d">{fecha(a.actualizado || a.creado)}</span>
              <p style={{ flex: 1 }}><b>{a.marca || 'Sin nombre'}</b> <span className="mut">· vende {plata(a.ventas)} por mes</span></p>
              <span className="mut">→</span>
            </Link>
          ))}
        </section>
      )}
    </>
  );
}
