const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export function plata(n) {
  if (n == null || isNaN(n)) return '—';
  const a = Math.abs(n);
  if (a >= 1e9) return `$${(n / 1e9).toLocaleString('es-AR', { maximumFractionDigits: 1 })} mil M`;
  if (a >= 1e6) return `$${(n / 1e6).toLocaleString('es-AR', { maximumFractionDigits: 1 })} M`;
  return `$${Math.round(n).toLocaleString('es-AR')}`;
}

export function numero(n, dec = 0) {
  if (n == null || isNaN(n)) return '—';
  return Number(n).toLocaleString('es-AR', { maximumFractionDigits: dec, minimumFractionDigits: 0 });
}

export function mesCorto(aaaamm) {
  const [a, m] = String(aaaamm).split('-');
  return `${MESES[Number(m) - 1]}${a ? ` ${a.slice(2)}` : ''}`;
}

export function fecha(iso, corto = false) {
  if (!iso) return '';
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(iso) ? `${iso}T12:00:00-03:00` : iso);
  return d.toLocaleDateString('es-AR', { day: 'numeric', month: corto ? 'short' : 'long', timeZone: 'America/Argentina/Buenos_Aires' });
}

export function resumenMetricas(metricas = []) {
  const fact = metricas.reduce((s, m) => s + (m.facturacion || 0), 0);
  const inv = metricas.reduce((s, m) => s + (m.inversion || 0), 0);
  const ventas = metricas.reduce((s, m) => s + (m.ventas || 0), 0);
  const mejor = metricas.reduce((b, m) => (!b || (m.facturacion || 0) > (b.facturacion || 0) ? m : b), null);
  return { fact, inv, ventas, retorno: inv ? fact / inv : null, mejor, ultimo: metricas[metricas.length - 1] };
}
