import { ROL } from './constantes.js'
import { ErrorDeValidacion } from './errores.js'
import { cifrarClave, validarEmail, validarTexto } from './utilidades.js'
import { Carrito } from './carrito.js'

export class Persona {
  #id
  #nombre
  #email
  #claveHash

  constructor({ id, nombre, email, clave, claveHash }) {
    const identificador = Number(id)
    if (!Number.isInteger(identificador) || identificador <= 0) {
      throw new ErrorDeValidacion('El identificador debe ser un entero positivo.')
    }
    this.#id = identificador
    this.#nombre = validarTexto(nombre, 'nombre')
    this.#email = validarEmail(email)
    if (claveHash) {
      this.#claveHash = String(claveHash)
    } else {
      this.#claveHash = cifrarClave(validarTexto(clave, 'contraseña', { min: 6 }))
    }
  }

  get id() {
    return this.#id
  }

  get nombre() {
    return this.#nombre
  }

  get email() {
    return this.#email
  }

  get rol() {
    throw new Error('El rol debe definirse en la subclase.')
  }

  verificarClave(clave) {
    return this.#claveHash === cifrarClave(String(clave))
  }

  describir() {
    return `${this.#nombre} <${this.#email}>`
  }

  toJSON() {
    return {
      id: this.#id,
      nombre: this.#nombre,
      email: this.#email,
      claveHash: this.#claveHash,
      rol: this.rol,
    }
  }

  static desdeJSON(datos) {
    if (datos.rol === ROL.PRODUCTOR) return Productor.desdeJSON(datos)
    if (datos.rol === ROL.CONSUMIDOR) return Consumidor.desdeJSON(datos)
    throw new ErrorDeValidacion(`Rol desconocido: ${datos.rol}`)
  }
}

export class Consumidor extends Persona {
  #carrito

  constructor(datos) {
    super(datos)
    this.#carrito =
      datos.carrito instanceof Carrito
        ? datos.carrito
        : Carrito.desdeJSON(datos.carrito)
  }

  get rol() {
    return ROL.CONSUMIDOR
  }

  get carrito() {
    return this.#carrito
  }

  toJSON() {
    return { ...super.toJSON(), carrito: this.#carrito.toJSON() }
  }

  static desdeJSON(datos) {
    return new Consumidor(datos)
  }
}

export class Productor extends Persona {
  #finca
  #vereda
  #telefono

  constructor(datos) {
    super(datos)
    this.#finca = validarTexto(datos.finca ?? 'Finca sin nombre', 'finca')
    this.#vereda = validarTexto(datos.vereda ?? 'Sin vereda', 'vereda')
    this.#telefono = String(datos.telefono ?? '').trim()
  }

  get rol() {
    return ROL.PRODUCTOR
  }

  get finca() {
    return this.#finca
  }

  get vereda() {
    return this.#vereda
  }

  get telefono() {
    return this.#telefono
  }

  actualizarPerfil({ finca, vereda, telefono } = {}) {
    if (finca !== undefined) this.#finca = validarTexto(finca, 'finca')
    if (vereda !== undefined) this.#vereda = validarTexto(vereda, 'vereda')
    if (telefono !== undefined) this.#telefono = String(telefono).trim()
    return this
  }

  describir() {
    return `${this.nombre} · ${this.#finca} (${this.#vereda})`
  }

  toJSON() {
    return {
      ...super.toJSON(),
      finca: this.#finca,
      vereda: this.#vereda,
      telefono: this.#telefono,
    }
  }

  static desdeJSON(datos) {
    return new Productor(datos)
  }
}
