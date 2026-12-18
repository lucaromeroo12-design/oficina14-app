import { plata, mesCorto } from '@/lib/formato';

// Barras por mes. La última barra se resalta. Con "linea" dibuja además la inversión.
export function Barras({ datos, valor = 'facturacion', linea, alto = 240, clave = 'mes', etiqueta, fmt = plata, cadaN = 1 }) {
  const et = etiqueta || ((d) => mesCorto(d[clave]).split(' ')[0]);
  if (!datos?.length) return <p className="vacio">Todavía no hay números cargados.</p>;
  const W = 720, H = alto, pad = { t: 28, r: 8, b: 30, l: 8 };
  if (datos.length > 14) { pad.r = 34; pad.l = 20; }
  const max = Math.max(...datos.map((d) => d[valor] || 0), ...(linea ? datos.map((d) => d[linea] || 0) : [0])) || 1;
  const n = datos.length, ancho = (W - pad.l - pad.r) / n, barra = Math.min(46, ancho * 0.62);
  const y = (v) => pad.t + (H - pad.t - pad.b) * (1 - v / max);
  const puntos = linea ? datos.map((d, i) => `${pad.l + ancho * i + ancho / 2},${y(d[linea] || 0)}`).join(' ') : '';
  const mejor = datos.reduce((b, d, i) => ((d[valor] || 0) > (datos[b][valor] || 0) ? i : b), 0);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="graf" role="img" aria-label="Gráfico por mes">
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <line key={f} x1={pad.l} x2={W - pad.r} y1={y(max * f)} y2={y(max * f)} className="grilla" />
      ))}
      {datos.map((d, i) => {
        const x = pad.l + ancho * i + (ancho - barra) / 2, v = d[valor] || 0;
        const destacada = i === mejor || i === n - 1;
        return (
          <g key={d[clave]}>
            <rect x={x} y={y(v)} width={barra} height={Math.max(2, H - pad.b - y(v))} rx={Math.min(7, barra / 3)} className={destacada ? 'b b-on' : 'b'}>
              <title>{`${et(d)}: ${fmt(v)}${linea ? ` · ${fmt(d[linea] || 0)}` : ''}${d.nota ? ` (${d.nota})` : ''}`}</title>
            </rect>
            {destacada && <text x={x + barra / 2} y={y(v) - 8} className="etq">{fmt(v)}</text>}
            {i % cadaN === (n - 1) % cadaN && <text x={x + barra / 2} y={H - 9} className="eje">{et(d)}</text>}
          </g>
        );
      })}
      {linea && <polyline points={puntos} className="linea" />}
    </svg>
  );
}

// Proyección con 3 escenarios. series = [{nombre, clase, valores:[mes0..mes12]}]
export function Proyeccion({ series, marcas = [3, 6, 12], alto = 280 }) {
  const W = 720, H = alto, pad = { t: 24, r: 92, b: 30, l: 8 };
  const n = series[0].valores.length - 1;
  const max = Math.max(...series.flatMap((s) => s.valores)) * 1.05 || 1;
  const min = Math.min(...series.flatMap((s) => s.valores)) * 0.9;
  const x = (i) => pad.l + ((W - pad.l - pad.r) * i) / n;
  const y = (v) => pad.t + (H - pad.t - pad.b) * (1 - (v - min) / (max - min || 1));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="graf" role="img" aria-label="Proyección a 12 meses">
      {marcas.map((m) => (
        <g key={m}>
          <line x1={x(m)} x2={x(m)} y1={pad.t} y2={H - pad.b} className="grilla" />
          <text x={x(m)} y={H - 9} className="eje">{m === 12 ? '1 año' : `${m} meses`}</text>
        </g>
      ))}
      <text x={x(0)} y={H - 9} className="eje" textAnchor="start">hoy</text>
      {series.map((s) => (
        <g key={s.nombre}>
          <polyline points={s.valores.map((v, i) => `${x(i)},${y(v)}`).join(' ')} className={`proy ${s.clase}`} />
          <circle cx={x(n)} cy={y(s.valores[n])} r="5" className={`pt ${s.clase}`} />
          <text x={x(n) + 10} y={y(s.valores[n]) + 4} className={`fin ${s.clase}`}>{plata(s.valores[n])}</text>
        </g>
      ))}
    </svg>
  );
}

// Mini línea para tarjetas.
export function Mini({ valores = [] }) {
  if (valores.length < 2) return null;
  const W = 120, H = 36, max = Math.max(...valores) || 1;
  const p = valores.map((v, i) => `${(W * i) / (valores.length - 1)},${H - 3 - (H - 6) * (v / max)}`).join(' ');
  return <svg viewBox={`0 0 ${W} ${H}`} className="mini" aria-hidden="true"><polyline points={p} /></svg>;
}
