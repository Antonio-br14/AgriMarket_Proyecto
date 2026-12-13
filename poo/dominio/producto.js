import { CATEGORIAS, UNIDADES } from './constantes.js'
import { ErrorDeValidacion } from './errores.js'
import {
  validarEnteroNoNegativo,
  validarEnteroPositivo,
  validarTexto,
} from './utilidades.js'

export class Producto {
  #id
  #nombre
  #categoria
  #precio
  #unidad
  #cantidad
  #desc
  #emoji
  #productorId
  #productor
  #vereda
  #activo

  constructor(datos) {
    const identificador = Number(datos.id)
    if (!Number.isInteger(identificador) || identificador <= 0) {
      throw new ErrorDeValidacion('El identificador del producto es inválido.')
    }
    this.#id = identificador
    this.#nombre = validarTexto(datos.nombre, 'nombre del producto')
    if (!CATEGORIAS.includes(datos.categoria)) {
      throw new ErrorDeValidacion(`Categoría inválida: ${datos.categoria}`)
    }
    this.#categoria = datos.categoria
    if (!UNIDADES.includes(datos.unidad)) {
      throw new ErrorDeValidacion(`Unidad inválida: ${datos.unidad}`)
    }
    this.#unidad = datos.unidad
    this.#precio = validarEnteroPositivo(datos.precio, 'precio')
    this.#cantidad = validarEnteroNoNegativo(datos.cantidad, 'cantidad')
    this.#desc = String(datos.desc ?? '').trim()
    this.#emoji = String(datos.emoji ?? '🌽')
    this.#productorId = Number(datos.productorId)
    this.#productor = validarTexto(datos.productor, 'productor')
    this.#vereda = validarTexto(datos.vereda, 'vereda')
    this.#activo = datos.activo !== false
  }

  get id() {
    return this.#id
  }

  get nombre() {
    return this.#nombre
  }

  get categoria() {
    return this.#categoria
  }

  get precio() {
    return this.#precio
  }

  get unidad() {
    return this.#unidad
  }

  get cantidad() {
    return this.#cantidad
  }

  get desc() {
    return this.#desc
  }

  get emoji() {
    return this.#emoji
  }

  get productorId() {
    return this.#productorId
  }

  get productor() {
    return this.#productor
  }

  get vereda() {
    return this.#vereda
  }

  get activo() {
    return this.#activo
  }

  get disponible() {
    return this.#activo && this.#cantidad > 0
  }

  actualizar({ nombre, categoria, unidad, precio, cantidad, desc, emoji } = {}) {
    if (nombre !== undefined) {
      this.#nombre = validarTexto(nombre, 'nombre del producto')
    }
    if (categoria !== undefined) {
      if (!CATEGORIAS.includes(categoria)) {
        throw new ErrorDeValidacion(`Categoría inválida: ${categoria}`)
      }
      this.#categoria = categoria
    }
    if (unidad !== undefined) {
      if (!UNIDADES.includes(unidad)) {
        throw new ErrorDeValidacion(`Unidad inválida: ${unidad}`)
      }
      this.#unidad = unidad
    }
    if (precio !== undefined) {
      this.#precio = validarEnteroPositivo(precio, 'precio')
    }
    if (cantidad !== undefined) {
      this.#cantidad = validarEnteroNoNegativo(cantidad, 'cantidad')
    }
    if (desc !== undefined) this.#desc = String(desc).trim()
    if (emoji !== undefined) this.#emoji = String(emoji)
    return this
  }

  desactivar() {
    this.#activo = false
    return this
  }

  toJSON() {
    return {
      id: this.#id,
      nombre: this.#nombre,
      categoria: this.#categoria,
      precio: this.#precio,
      unidad: this.#unidad,
      cantidad: this.#cantidad,
      desc: this.#desc,
      emoji: this.#emoji,
      productorId: this.#productorId,
      productor: this.#productor,
      vereda: this.#vereda,
      activo: this.#activo,
    }
  }

  static desdeJSON(datos) {
    return new Producto(datos)
  }
}
