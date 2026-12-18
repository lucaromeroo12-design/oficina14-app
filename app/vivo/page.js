import { todos } from '@/lib/store';
import { sumarCasoVivo } from '@/lib/acciones';

export const dynamic = 'force-dynamic';

function cuando(iso) {
  const d = new Date(iso);
  const dia = d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Argentina/Buenos_Aires' });
  const h = d.toLocaleTimeString('es-AR', { hour: 'numeric', minute: '2-digit', hour12: false, timeZone: 'America/Argentina/Buenos_Aires' });
  return `${dia.charAt(0).toUpperCase()}${dia.slice(1)} · ${h.replace(':00', '')} h`;
}

export default async function Vivo() {
  const vivos = (await todos('vivos')).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const ahora = new Date();
  const proximo = vivos.find((v) => new Date(v.fecha) > ahora) || vivos[vivos.length - 1];
  const dias = proximo ? Math.ceil((new Date(proximo.fecha) - ahora) / 86400000) : null;

  return (
    <>
      <div className="hola">
        <div>
          <h1>Vivo de asesorías</h1>
          <p className="mut">Todos los martes a las 20 h en Instagram, con tu cara. 45 minutos en 3 bloques.</p>
        </div>
      </div>
      {proximo ? (
        <div className="grid g2" style={{ alignItems: 'start' }}>
          <section className="card">
            <span className="chip">{proximo.titulo}</span>
            <p className="cuenta" style={{ marginTop: 12 }}>{dias > 1 ? `Faltan ${dias} días` : dias === 1 ? 'Es mañana' : '¡Es hoy!'}</p>
            <p className="mut">{cuando(proximo.fecha)}</p>
            <div className="sec">
              {proximo.bloques.map((b, i) => {
                const [min, ...txt] = b.split(':');
                return <div className="bloque" key={i}><span className="min">{min}</span><p>{txt.join(':').trim()}</p></div>;
              })}
            </div>
          </section>
          <section className="card">
            <div className="cab"><h2>Casos anotados</h2><span className="chip gris">{(proximo.casos || []).length}</span></div>
            {(proximo.casos || []).map((c, i) => (
              <div className="nota" key={i}><b>{c.quien}</b>{c.cuenta && <span className="mut"> · {c.cuenta}</span>}<small>{c.duda}</small></div>
            ))}
            {!(proximo.casos || []).length && <p className="mut chico" style={{ marginBottom: 8 }}>Cuando alguien te escriba para que veas su cuenta en vivo, anotalo acá.</p>}
            <form action={sumarCasoVivo} className="f">
              <input type="hidden" name="id" value={proximo.id} />
              <label>Nombre o usuario<input name="quien" required placeholder="@tiendasol" /></label>
              <label>Cuenta o web<input name="cuenta" placeholder="tiendasol.com.ar" /></label>
              <label>Qué quiere saber<textarea name="duda" placeholder="Gasta en anuncios y no vende" /></label>
              <button className="btn">Anotar caso</button>
            </form>
          </section>
        </div>
      ) : <div className="card vacio">No hay vivos planificados.</div>}
    </>
  );
}
