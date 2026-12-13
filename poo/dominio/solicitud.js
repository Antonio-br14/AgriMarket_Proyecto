import { ENTREGAS, ESTADO } from './constantes.js'
import { ErrorDeNegocio, ErrorDeValidacion } from './errores.js'
import { ItemCarrito } from './carrito.js'
import { fechaCorta, validarTexto } from './utilidades.js'

export class Solicitud {
  #id
  #items
  #total
  #estado
  #consumidorId
  #consumidor
  #productorId
  #fecha
  #entrega
  #direccion
  #telefono

  constructor(datos) {
    const identificador = Number(datos.id)
    if (!Number.isInteger(identificador) || identificador <= 0) {
      throw new ErrorDeValidacion('El identificador de la solicitud es inválido.')
    }
    if (!datos.items?.length) {
      throw new ErrorDeNegocio('La solicitud debe tener al menos un producto.')
    }
    if (!ENTREGAS.includes(datos.entrega ?? ENTREGAS[0])) {
      throw new ErrorDeValidacion(`Forma de entrega inválida: ${datos.entrega}`)
    }
    this.#id = identificador
    this.#items = datos.items.map((item) =>
      item instanceof ItemCarrito ? item : ItemCarrito.desdeJSON(item),
    )
    this.#total = this.#items.reduce((suma, item) => suma + item.subtotal, 0)
    this.#estado = datos.estado ?? ESTADO.PENDIENTE
    this.#consumidorId = Number(datos.consumidorId)
    this.#consumidor = validarTexto(datos.consumidor, 'consumidor')
    this.#productorId = Number(datos.productorId)
    this.#fecha = datos.fecha ?? fechaCorta()
    this.#entrega = datos.entrega ?? ENTREGAS[0]
    this.#direccion = validarTexto(datos.direccion, 'dirección')
    this.#telefono = validarTexto(datos.telefono, 'teléfono')
  }

  get id() {
    return this.#id
  }

  get items() {
    return [...this.#items]
  }

  get total() {
    return this.#total
  }

  get estado() {
    return this.#estado
  }

  get consumidorId() {
    return this.#consumidorId
  }

  get consumidor() {
    return this.#consumidor
  }

  get productorId() {
    return this.#productorId
  }

  get fecha() {
    return this.#fecha
  }

  get entrega() {
    return this.#entrega
  }

  get direccion() {
    return this.#direccion
  }

  get telefono() {
    return this.#telefono
  }

  get pendiente() {
    return this.#estado === ESTADO.PENDIENTE
  }

  get resumen() {
    return this.#items
      .map((item) => `${item.cantidad} ${item.unidad} ${item.nombre}`)
      .join(' | ')
  }

  aceptar() {
    this.#cambiarEstado(ESTADO.ACEPTADA)
    return this
  }

  rechazar() {
    this.#cambiarEstado(ESTADO.RECHAZADA)
    return this
  }

  #cambiarEstado(nuevoEstado) {
    if (this.#estado !== ESTADO.PENDIENTE) {
      throw new ErrorDeNegocio(
        `La solicitud #${this.#id} ya fue ${this.#estado.toLowerCase()}.`,
      )
    }
    this.#estado = nuevoEstado
  }

  toJSON() {
    return {
      id: this.#id,
      items: this.#items.map((item) => item.toJSON()),
      total: this.#total,
      estado: this.#estado,
      consumidorId: this.#consumidorId,
      consumidor: this.#consumidor,
      productorId: this.#productorId,
      fecha: this.#fecha,
      entrega: this.#entrega,
      direccion: this.#direccion,
      telefono: this.#telefono,
    }
  }

  static desdeJSON(datos) {
    return new Solicitud(datos)
  }
}
