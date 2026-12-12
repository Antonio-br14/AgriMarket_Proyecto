import { totalCarrito } from './carrito'

export function crearSolicitud({ items, consumidor, id, fecha }) {
  return {
    id: id ?? Date.now(),
    items: items.slice(),
    total: totalCarrito(items),
    estado: 'Pendiente',
    consumidor,
    fecha: fecha ?? new Date().toLocaleDateString('es-CO'),
  }
}

export const responderSolicitud = (solicitudes, id, estado) =>
  solicitudes.map((s) => (s.id === id ? { ...s, estado } : s))
