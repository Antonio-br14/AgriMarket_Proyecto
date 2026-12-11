export const totalCarrito = (items) =>
  items.reduce((total, item) => total + item.precio * item.cant, 0)

export function agregarAlCarrito(items, producto, cantidad) {
  const existente = items.find((item) => item.id === producto.id)
  if (existente) {
    return items.map((item) =>
      item.id === producto.id ? { ...item, cant: item.cant + cantidad } : item,
    )
  }
  return [
    ...items,
    {
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      emoji: producto.emoji,
      cant: cantidad,
      unidad: producto.unidad,
    },
  ]
}

export const quitarDelCarrito = (items, indice) => items.filter((_, i) => i !== indice)
