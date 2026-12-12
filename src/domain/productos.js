export function crearProducto(datos, productor) {
  return {
    id: Date.now(),
    ...datos,
    productor: productor.nombre,
    vereda: productor.vereda,
  }
}

export const actualizarProducto = (productos, id, datos) =>
  productos.map((p) => (p.id === id ? { ...p, ...datos } : p))

export const eliminarProducto = (productos, id) => productos.filter((p) => p.id !== id)
