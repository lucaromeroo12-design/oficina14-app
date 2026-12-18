// Datos iniciales reales al 18/12/2026. Las cifras de Club Whisky salen de Escalafy (pesos).
const hoy = '2026-12-18T15:00:00.000Z';

export const SEED = {
  clientes: [
    {
      id: 'oficina14', nombre: 'Oficina 14', rubro: 'Servicios de IA para pymes y ecommerce', tipo: 'propia', plan: '—', estado: 'activo', creado: hoy,
      cerebro: {
        quienes: 'Oficina 14 le da a pymes y ecommerce un equipo de 14 empleados de IA dentro de Claude. Producen y proponen; el dueño aprueba.',
        oferta: 'Oficina 14 $89.990 · Equipo de 5 $44.990 · Empleado suelto $19.990 · Llave en mano $249.990 · Abono Al Día $11.990/$24.990 · La hacemos por vos: alta $490.000, Pro $390.000/mes, Total $690.000/mes · Oficio (curso) US$ 19.',
        objetivos: 'Primeros 3 clientes de "La hacemos por vos". Vivo semanal de asesorías los martes 20 h. Casos reales con Club Whisky.',
        tono: 'Rioplatense, voseo, directo y con números. Nada de promesas de resultados ni cifras inventadas.',
        notas: [
          { fecha: '2026-12-18', texto: 'Decisiones: app propia, comité de crecimiento diario, 3 marcas nuevas por mes, vivo con cara, casos con montos reales.' },
        ],
      },
      metricas: [{ mes: '2026-11', ventas: 1, facturacion: 59990, nota: 'Pedido #1001 del 7/11' }],
      conexiones: [
        { id: 'shopify', valor: 'oficina14.com', estado: 'activa' },
        { id: 'instagram', valor: '@oficina14.ia', estado: 'activa' },
      ],
    },
    {
      id: 'club-whisky', nombre: 'Club Whisky', rubro: 'Regalos · kits para ahumar whisky', tipo: 'propia (caso)', plan: '—', estado: 'activo', creado: hoy,
      cerebro: {
        quienes: 'Marca argentina de regalos cofundada en abril de 2026. Vende por tienda propia y Mercado Libre, casi todo con anuncios de Meta. Trabaja con IA desde mayo de 2026.',
        oferta: 'Kits para ahumar whisky y regalos. Fecha fuerte: Día del Padre (junio). Segunda: Navidad.',
        objetivos: 'Navidad 2026. Contar el caso real en contenido de Oficina 14.',
        tono: 'Ver manual de marca de Club Whisky. Reglas de alcohol: leyenda legal, solo mayores de edad.',
        notas: [{ fecha: '2026-12-18', texto: 'Datos de Escalafy disponibles desde abril de 2026. Revisar costos cargados antes de publicar márgenes.' }],
      },
      conexiones: [
        { id: 'escalafy', valor: 'Club Whisky', estado: 'activa' },
        { id: 'meta', valor: 'act_1353772212788366', estado: 'activa' },
        { id: 'tiendanube', valor: 'clubwhisky.mitiendanube.com', estado: 'activa' },
        { id: 'instagram', valor: 'Club Whisky', estado: 'pendiente', nota: 'No está vinculado a la cuenta publicitaria' },
        { id: 'mercadolibre', valor: 'Club Whisky', estado: 'pendiente', nota: 'Reconectar Mercado Libre en Claude' },
      ],
      metricas: [
        { mes: '2026-04', ventas: 45, facturacion: 6540310, inversion: 857426 },
        { mes: '2026-05', ventas: 690, facturacion: 80853134, inversion: 12043822 },
        { mes: '2026-06', ventas: 1557, facturacion: 181458669, inversion: 24437266 },
        { mes: '2026-07', ventas: 524, facturacion: 60334068, inversion: 17905339 },
        { mes: '2026-08', ventas: 357, facturacion: 42668553, inversion: 12622034 },
        { mes: '2026-09', ventas: 263, facturacion: 31739037, inversion: 6704300 },
        { mes: '2026-10', ventas: 236, facturacion: 29384585, inversion: 5414255 },
        { mes: '2026-11', ventas: 356, facturacion: 46621085, inversion: 12328107 },
        { mes: '2026-12', ventas: 447, facturacion: 54553248, inversion: 9561371, nota: 'al 17/12' },
      ],
    },
  ],
  propuestas: [
    {
      id: 'pro-vivo1', cliente: 'oficina14', titulo: 'Hacer el primer vivo de asesorías el martes 22 a las 20', estado: 'pendiente', quien: 'humano', autor: 'Comité de crecimiento', creado: hoy,
      problema: 'Oficina 14 no tiene casos de clientes ni una fuente de interesados fija.',
      solucion: 'Vivo en Instagram de 45 min en bloques de 15: caso Club Whisky, auditoría en vivo de una cuenta que se anote, preguntas. Formulario para mandar casos desde la bio.',
      impacto: 'Primeros 5–10 interesados en auditorías en el mes', impactoDias: 30,
    },
    {
      id: 'pro-caso-cw', cliente: 'oficina14', titulo: 'Contar el caso Club Whisky en 3 reels con números reales', estado: 'pendiente', quien: 'robot', autor: 'Comité de crecimiento', creado: hoy,
      problema: 'El contenido de @oficina14.ia tiene pocas vistas y no muestra resultados propios.',
      solucion: 'Serie "De 0 a $534 M": 1) cómo arrancó, 2) junio y el Día del Padre, 3) cómo se maneja la inversión mes a mes. Datos de Escalafy, con la voz de Tomi y demo en pantalla.',
      impacto: 'Duplicar la mediana de vistas y sumar guardados y compartidos', impactoDias: 7,
    },
    {
      id: 'pro-auditoria', cliente: 'oficina14', titulo: 'Usar la auditoría con proyección en cada llamada de venta', estado: 'pendiente', quien: 'humano', autor: 'Comité de crecimiento', creado: hoy,
      problema: 'Las llamadas no muestran a dónde puede llegar el cliente.',
      solucion: 'Completar la sección Auditoría con los datos del prospecto durante la llamada y mandarle el resumen con los 3 escenarios.',
      impacto: 'Cerrar 1 de cada 3 auditorías', impactoDias: 30,
    },
  ],
  tareas: [],
  bitacora: [
    { id: 'bit-1', fecha: '2026-12-18', titulo: 'Arranca la app propia de Oficina 14', texto: 'Clientes, cerebro por cliente, propuestas para aprobar, tareas, impacto medido, auditoría y vivo semanal.', creado: hoy },
  ],
  auditorias: [],
  vivos: [
    {
      id: 'vivo-2026-12-22', fecha: '2026-12-22T20:00:00-03:00', titulo: 'Asesorías en vivo #1', estado: 'planificado', creado: hoy,
      bloques: [
        '0–15: Caso Club Whisky: de 0 a $534 millones desde abril (números reales de Escalafy)',
        '15–30: Auditoría en vivo de una cuenta que se anotó',
        '30–45: Preguntas del chat + cómo pedir tu auditoría gratis (3 lugares por mes)',
      ],
      casos: [],
    },
  ],
  casos: [],
};
