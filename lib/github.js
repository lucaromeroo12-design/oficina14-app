// Copia las conexiones de todos los clientes a data/conexiones.json en el repositorio,
// para que la sincronización diaria sepa qué traer de cada marca.
// Necesita GITHUB_TOKEN (token con permiso de escritura solo sobre este repositorio).
const REPO = process.env.GITHUB_REPO || 'lucaromeroo12-design/oficina14-app';
const RUTA = 'data/conexiones.json';

export async function espejarConexiones(clientes) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return { ok: false, motivo: 'sin-token' };
  const cuerpo = clientes
    .filter((c) => (c.conexiones || []).length)
    .map((c) => ({ id: c.id, nombre: c.nombre, conexiones: c.conexiones.map(({ id, valor, estado }) => ({ id, valor, estado })) }));
  const h = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
  const url = `https://api.github.com/repos/${REPO}/contents/${RUTA}`;
  const actual = await fetch(url, { headers: h, cache: 'no-store' });
  const sha = actual.ok ? (await actual.json()).sha : undefined;
  const contenido = JSON.stringify(cuerpo, null, 2) + '\n';
  const r = await fetch(url, {
    method: 'PUT', headers: h,
    body: JSON.stringify({ message: 'Conexiones actualizadas desde la app [skip ci]', content: Buffer.from(contenido).toString('base64'), sha }),
  });
  return { ok: r.ok, motivo: r.ok ? '' : `github-${r.status}` };
}
