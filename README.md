# Oficina 14 · App

Panel propio de Oficina 14: clientes con su cerebro, propuestas para decidir, auditoría con proyección y vivo semanal.

- Next.js en Vercel. Los datos se guardan en Vercel Blob (un JSON por colección).
- Acceso: protección de Vercel. Opcional: variable `ADMIN_PASSWORD` para pedir clave.
- API para rutinas: `GET/POST /api/data/<coleccion>` con `Authorization: Bearer <ROUTINE_TOKEN>`.
  Colecciones: clientes, propuestas, tareas, bitacora, auditorias, vivos, casos.

Local: `npm install && npm run dev`.
