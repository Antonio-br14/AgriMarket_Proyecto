import { dinero } from '../dominio/utilidades.js'

const ANCHO = 78

export const linea = (caracter = '=') => console.log(caracter.repeat(ANCHO))

export function titulo(texto) {
  linea()
  console.log(texto)
  linea()
}

export function subtitulo(texto) {
  console.log(`\n--- ${texto} ---`)
}

function imprimirTabla(columnas, filas) {
  if (!filas.length) {
    console.log('Sin registros para mostrar.')
    return
  }
  const anchos = columnas.map((columna, indice) =>
    Math.max(
      columna.length,
      ...filas.map((fila) => String(fila[indice] ?? '').length),
    ),
  )
  const separador = '+' + anchos.map((ancho) => '-'.repeat(ancho + 2)).join('+') + '+'
  const formatear = (celdas) =>
    '| ' +
    celdas
      .map((celda, indice) => String(celda ?? '').padEnd(anchos[indice]))
      .join(' | ') +
    ' |'

  console.log(separador)
  console.log(formatear(columnas))
  console.log(separador)
  for (const fila of filas) console.log(formatear(fila))
  console.log(separador)
}

export function tablaProductos(productos, { mostrarEstado = false } = {}) {
  const columnas = ['ID', 'Producto', 'Categoría', 'Precio', 'Cantidad', 'Productor']
  if (mostrarEstado) columnas.push('Estado')
  const filas = productos.map((producto) => {
    const fila = [
      producto.id,
      `${producto.emoji} ${producto.nombre}`,
      producto.categoria,
      `${dinero(producto.precio)} / ${producto.unidad}`,
      `${producto.cantidad} ${producto.unidad}`,
      `${producto.productor} (${producto.vereda})`,
    ]
    if (mostrarEstado) fila.push(producto.activo ? 'Activo' : 'Inactivo')
    return fila
  })
  imprimirTabla(columnas, filas)
}

export function tablaCarrito(carrito) {
  if (carrito.vacio) {
    console.log('La solicitud está vacía.')
    return
  }
  imprimirTabla(
    ['#', 'Producto', 'Cantidad', 'Precio', 'Subtotal'],
    carrito.items.map((item, indice) => [
      indice + 1,
      `${item.emoji} ${item.nombre}`,
      `${item.cantidad} ${item.unidad}`,
      dinero(item.precio),
      dinero(item.subtotal),
    ]),
  )
  console.log(`TOTAL: ${dinero(carrito.total)}`)
}

export function tablaSolicitudes(solicitudes) {
  imprimirTabla(
    ['ID', 'Fecha', 'Consumidor', 'Productos', 'Total', 'Entrega', 'Estado'],
    solicitudes.map((solicitud) => [
      solicitud.id,
      solicitud.fecha,
      solicitud.consumidor,
      solicitud.resumen,
      dinero(solicitud.total),
      solicitud.entrega,
      solicitud.estado,
    ]),
  )
}

export function detalleProducto(producto) {
  subtitulo(`Producto #${producto.id}`)
  console.log(`${producto.emoji}  ${producto.nombre}`)
  console.log(`Categoría: ${producto.categoria}`)
  console.log(`Precio: ${dinero(producto.precio)} / ${producto.unidad}`)
  console.log(`Disponible: ${producto.cantidad} ${producto.unidad}`)
  console.log(`Productor: ${producto.productor} · ${producto.vereda}`)
  console.log(`Descripción: ${producto.desc}`)
}
