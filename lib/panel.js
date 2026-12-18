import { todos } from './store';

// Busca el cliente dueño de un link de panel. Solo se usa del lado del servidor.
export async function clientePorToken(token) {
  if (!token || token.length < 16) return null;
  return (await todos('clientes')).find((c) => c.panelToken && c.panelToken === token) || null;
}
