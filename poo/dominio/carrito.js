import { ErrorDeNegocio, NoEncontrado } from './errores.js'
import { validarEnteroPositivo } from './utilidades.js'

export class ItemCarrito {
  #productoId
  #nombre
  #precio
  #unidad
  #emoji
  #productorId
  #cantidad

  constructor(producto, cantidad) {
    this.#productoId = producto.id
    this.#nombre = producto.nombre
    this.#precio = producto.precio
    this.#unidad = producto.unidad
    this.#emoji = producto.emoji
    this.#productorId = producto.productorId
    this.#cantidad = validarEnteroPositivo(cantidad, 'cantidad')
  }

  get productoId() {
    return this.#productoId
  }

  get nombre() {
    return this.#nombre
  }

  get precio() {
    return this.#precio
  }

  get unidad() {
    return this.#unidad
  }

  get emoji() {
    return this.#emoji
  }

  get productorId() {
    return this.#productorId
  }

  get cantidad() {
    return this.#cantidad
  }

  get subtotal() {
    return this.#precio * this.#cantidad
  }

  aumentar(cantidad) {
    this.#cantidad = validarEnteroPositivo(
      this.#cantidad + Number(cantidad),
      'cantidad',
    )
    return this
  }

  toJSON() {
    return {
      productoId: this.#productoId,
      nombre: this.#nombre,
      precio: this.#precio,
      unidad: this.#unidad,
      emoji: this.#emoji,
      productorId: this.#productorId,
      cantidad: this.#cantidad,
    }
  }

  static desdeJSON(datos) {
    return new ItemCarrito(
      {
        id: datos.productoId,
        nombre: datos.nombre,
        precio: datos.precio,
        unidad: datos.unidad,
        emoji: datos.emoji,
        productorId: datos.productorId,
      },
      datos.cantidad,
    )
  }
}

export class Carrito {
  #items

  constructor(items = []) {
    this.#items = items
  }

  get items() {
    return [...this.#items]
  }

  get vacio() {
    return this.#items.length === 0
  }

  get total() {
    return this.#items.reduce((suma, item) => suma + item.subtotal, 0)
  }

  get cantidadProductos() {
    return this.#items.reduce((suma, item) => suma + item.cantidad, 0)
  }

  agregar(producto, cantidad) {
    if (!producto.disponible) {
      throw new ErrorDeNegocio(
        `El producto "${producto.nombre}" no está disponible.`,
      )
    }
    const existente = this.#items.find(
      (item) => item.productoId === producto.id,
    )
    if (existente) {
      existente.aumentar(cantidad)
      return this
    }
    this.#items.push(new ItemCarrito(producto, cantidad))
    return this
  }

  quitar(indice) {
    if (indice < 0 || indice >= this.#items.length) {
      throw new NoEncontrado('El artículo indicado no existe en la solicitud.')
    }
    this.#items.splice(indice, 1)
    return this
  }

  vaciar() {
    this.#items = []
    return this
  }

  agruparPorProductor() {
    const grupos = new Map()
    for (const item of this.#items) {
      if (!grupos.has(item.productorId)) grupos.set(item.productorId, [])
      grupos.get(item.productorId).push(item)
    }
    return grupos
  }

  toJSON() {
    return this.#items.map((item) => item.toJSON())
  }

  static desdeJSON(lista) {
    if (!Array.isArray(lista)) return new Carrito()
    return new Carrito(lista.map((item) => ItemCarrito.desdeJSON(item)))
  }
}
