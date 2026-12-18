// Catálogo de conexiones que puede tener una marca. "trae" es lo que la sincronización
// diaria vuelca en la app; "acceso" es lo que el cliente tiene que hacer para dárnoslo.
export const CONECTORES = [
  {
    id: 'escalafy', nombre: 'Escalafy', color: '#ff6a3d', letra: 'E',
    trae: 'Ventas, inversión y ganancia por mes',
    campo: 'Nombre de la organización en Escalafy', ejemplo: 'Club Whisky',
    acceso: 'Desde Escalafy → Configuración → Equipo, que invite a tu mail con rol de lectura.',
  },
  {
    id: 'meta', nombre: 'Meta Ads', color: '#1877f2', letra: 'M',
    trae: 'Inversión, ventas y costo por venta de los anuncios',
    campo: 'ID de la cuenta publicitaria', ejemplo: 'act_123456789',
    acceso: 'Desde business.facebook.com → Configuración → Socios, que te agregue como socio con acceso a la cuenta publicitaria.',
  },
  {
    id: 'instagram', nombre: 'Instagram', color: '#e1306c', letra: 'IG',
    trae: 'Seguidores, alcance y mejores publicaciones',
    campo: 'Usuario de Instagram', ejemplo: '@tumarca',
    acceso: 'Desde business.facebook.com → Configuración → Socios, que te dé acceso a la página y a la cuenta de Instagram.',
  },
  {
    id: 'tiendanube', nombre: 'Tiendanube', color: '#2c3357', letra: 'TN',
    trae: 'Ventas, pedidos y productos más vendidos',
    campo: 'Dirección de la tienda', ejemplo: 'tumarca.mitiendanube.com',
    acceso: 'Desde el administrador → Configuración → Usuarios y notificaciones, que te agregue como usuario con permiso de estadísticas y productos.',
  },
  {
    id: 'shopify', nombre: 'Shopify', color: '#5e8e3e', letra: 'S',
    trae: 'Ventas, pedidos y productos más vendidos',
    campo: 'Dirección .myshopify.com', ejemplo: 'tumarca.myshopify.com',
    acceso: 'Desde el admin → Configuración → Usuarios, que te invite como colaborador o empleado con permiso de informes y productos.',
  },
  {
    id: 'mercadolibre', nombre: 'Mercado Libre', color: '#ffe600', tinta: '#2d3277', letra: 'ML',
    trae: 'Ventas, preguntas y reputación',
    campo: 'Usuario vendedor', ejemplo: 'TUMARCA_OFICIAL',
    acceso: 'Que te agregue como operador en Mi cuenta → Configuración → Usuarios y permisos, o que autorice el conector una vez en una llamada.',
  },
  {
    id: 'metricool', nombre: 'Metricool', color: '#00b4d8', letra: 'MC',
    trae: 'Métricas de todas sus redes y publicaciones programadas',
    campo: 'Nombre de la marca en Metricool', ejemplo: 'Tu Marca',
    acceso: 'Que te comparta la marca desde Metricool → Ajustes → Equipo, o la sumás a tu cuenta con su permiso.',
  },
  {
    id: 'google', nombre: 'Google Drive / Sheets', color: '#0f9d58', letra: 'G',
    trae: 'Planillas de costos, stock o ventas que ya use',
    campo: 'Link de la carpeta o planilla', ejemplo: 'https://docs.google.com/…',
    acceso: 'Que comparta la carpeta o la planilla con tu mail como lector.',
  },
];

export const ESTADOS = {
  pendiente: { txt: 'Esperando acceso', clase: 'warn' },
  activa: { txt: 'Conectada', clase: 'ok' },
  error: { txt: 'Revisar', clase: 'bad' },
};

export const porId = (id) => CONECTORES.find((c) => c.id === id);
