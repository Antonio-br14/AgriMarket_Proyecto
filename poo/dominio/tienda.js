import { ESTADO, ROL } from './constantes.js'
import {
  ErrorDeAutenticacion,
  ErrorDeNegocio,
  ErrorDeValidacion,
} from './errores.js'
import { Consumidor, Persona, Productor } from './persona.js'
import { Producto } from './producto.js'
import { Catalogo } from './catalogo.js'
import { Solicitud } from './solicitud.js'
import { fechaCorta, validarTexto } from './utilidades.js'
import { solicitudesACsv } from './csv.js'

const siguienteId = (coleccion) =>
  coleccion.reduce((maximo, item) => Math.max(maximo, Number(item.id) || 0), 0) +
  1

const USUARIOS_SEMILLA = [
  {
    id: 1,
    nombre: 'María Fernanda',
    email: 'maria@ejemplo.com',
    rol: ROL.CONSUMIDOR,
  },
  {
    id: 2,
    nombre: 'José Ramón',
    email: 'jose@ejemplo.com',
    rol: ROL.PRODUCTOR,
    finca: 'Finca El Naranjal',
    vereda: 'El Naranjal',
  },
  {
    id: 3,
    nombre: 'María López',
    email: 'maria.lopez@ejemplo.com',
    rol: ROL.PRODUCTOR,
    finca: 'Finca La Esperanza',
    vereda: 'La Esperanza',
  },
  {
    id: 4,
    nombre: 'Pedro Ruiz',
    email: 'pedro@ejemplo.com',
    rol: ROL.PRODUCTOR,
    finca: 'Finca El Cedro',
    vereda: 'El Cedro',
  },
  {
    id: 5,
    nombre: 'Ana Gómez',
    email: 'ana@ejemplo.com',
    rol: ROL.PRODUCTOR,
    finca: 'Finca El Naranjal',
    vereda: 'El Naranjal',
  },
]

const PRODUCTOS_SEMILLA = [
  {
    id: 1,
    nombre: 'Plátano hartón',
    categoria: 'Frutas',
    precio: 2500,
    unidad: 'kg',
    cantidad: 80,
    emoji: '🍌',
    productorId: 2,
    productor: 'José Ramón',
    vereda: 'El Naranjal',
    desc: 'Plátano fresco de cosecha reciente.',
  },
  {
    id: 2,
    nombre: 'Yuca',
    categoria: 'Tubérculos',
    precio: 1800,
    unidad: 'kg',
    cantidad: 60,
    emoji: '🥔',
    productorId: 3,
    productor: 'María López',
    vereda: 'La Esperanza',
    desc: 'Yuca de buena calidad, recién cosechada.',
  },
  {
    id: 3,
    nombre: 'Maíz',
    categoria: 'Cereales',
    precio: 2200,
    unidad: 'kg',
    cantidad: 100,
    emoji: '🌽',
    productorId: 4,
    productor: 'Pedro Ruiz',
    vereda: 'El Cedro',
    desc: 'Maíz seco, listo para moler.',
  },
  {
    id: 4,
    nombre: 'Lechuga',
    categoria: 'Hortalizas',
    precio: 1500,
    unidad: 'unidad',
    cantidad: 40,
    emoji: '🥬',
    productorId: 5,
    productor: 'Ana Gómez',
    vereda: 'El Naranjal',
    desc: 'Lechuga fresca y crujiente.',
  },
  {
    id: 5,
    nombre: 'Cacao',
    categoria: 'Otros',
    precio: 8000,
    unidad: 'kg',
    cantidad: 30,
    emoji: '🍫',
    productorId: 2,
    productor: 'José Ramón',
    vereda: 'El Naranjal',
    desc: 'Cacao de aroma, fermentado y seco.',
  },
  {
    id: 6,
    nombre: 'Naranja',
    categoria: 'Frutas',
    precio: 2000,
    unidad: 'kg',
    cantidad: 70,
    emoji: '🍊',
    productorId: 3,
    productor: 'María López',
    vereda: 'La Esperanza',
    desc: 'Naranja dulce para jugo.',
  },
  {
    id: 7,
    nombre: 'Cilantro',
    categoria: 'Hortalizas',
    precio: 800,
    unidad: 'unidad',
    cantidad: 50,
    emoji: '🌿',
    productorId: 5,
    productor: 'Ana Gómez',
    vereda: 'El Naranjal',
    desc: 'Cilantro fresco aromático.',
  },
]

export class Tienda {
  #repositorio
  #ahora
  #usuarios = []
  #catalogo = new Catalogo()
  #solicitudes = []
  #iniciada = false

  constructor({ repositorio, ahora = () => new Date() } = {}) {
    if (!repositorio?.cargar || !repositorio?.guardar) {
      throw new ErrorDeValidacion('La tienda requiere un repositorio válido.')
    }
    this.#repositorio = repositorio
    this.#ahora = ahora
  }

  get catalogo() {
    return this.#catalogo
  }

  get usuarios() {
    return [...this.#usuarios]
  }

  get solicitudes() {
    return [...this.#solicitudes]
  }

  async iniciar() {
    if (this.#iniciada) return this
    const datos = await this.#repositorio.cargar()
    if (datos) {
      this.#hidratar(datos)
    } else {
      await this.#sembrar()
    }
    this.#iniciada = true
    return this
  }

  #hidratar(datos) {
    this.#usuarios = (datos.usuarios ?? []).map((usuario) =>
      Persona.desdeJSON(usuario),
    )
    this.#catalogo = new Catalogo(datos.productos ?? [])
    this.#solicitudes = (datos.solicitudes ?? []).map((solicitud) =>
      Solicitud.desdeJSON(solicitud),
    )
  }

  async #sembrar() {
    this.#usuarios = USUARIOS_SEMILLA.map((usuario) =>
      Persona.desdeJSON({ ...usuario, clave: '123456' }),
    )
    this.#catalogo = new Catalogo(PRODUCTOS_SEMILLA)
    this.#solicitudes = []
    await this.#persistir()
  }

  async #persistir() {
    await this.#repositorio.guardar({
      version: 1,
      actualizado: this.#ahora().toISOString(),
      usuarios: this.#usuarios.map((usuario) => usuario.toJSON()),
      productos: this.#catalogo.toJSON(),
      solicitudes: this.#solicitudes.map((solicitud) => solicitud.toJSON()),
    })
  }

  #exigirConsumidor(persona) {
    if (!(persona instanceof Consumidor)) {
      throw new ErrorDeNegocio('Esta acción requiere una cuenta de consumidor.')
    }
  }

  #exigirProductor(persona) {
    if (!(persona instanceof Productor)) {
      throw new ErrorDeNegocio('Esta acción requiere una cuenta de productor.')
    }
  }

  buscarUsuarioPorEmail(email) {
    const buscado = String(email ?? '').trim().toLowerCase()
    return this.#usuarios.find((usuario) => usuario.email === buscado) ?? null
  }

  async registrar({
    nombre,
    email,
    clave,
    rol = ROL.CONSUMIDOR,
    finca,
    vereda,
    telefono,
  }) {
    if (this.buscarUsuarioPorEmail(email)) {
      throw new ErrorDeValidacion(
        'Ya existe una cuenta registrada con ese correo electrónico.',
      )
    }
    const datos = {
      id: siguienteId(this.#usuarios),
      nombre,
      email,
      clave,
      finca,
      vereda,
      telefono,
    }
    const persona =
      rol === ROL.PRODUCTOR ? new Productor(datos) : new Consumidor(datos)
    this.#usuarios.push(persona)
    await this.#persistir()
    return persona
  }

  autenticar(email, clave) {
    const usuario = this.buscarUsuarioPorEmail(email)
    if (!usuario || !usuario.verificarClave(clave)) {
      throw new ErrorDeAutenticacion('Correo o contraseña incorrectos.')
    }
    return usuario
  }

  listarProductos(opciones) {
    return this.#catalogo.listar(opciones)
  }

  obtenerProducto(id) {
    return this.#catalogo.buscarPorId(id)
  }

  productosDe(productorId) {
    return this.#catalogo.deProductor(productorId)
  }

  async publicar(productor, datos) {
    this.#exigirProductor(productor)
    const producto = new Producto({
      id: siguienteId(this.#catalogo.productos),
      ...datos,
      productorId: productor.id,
      productor: productor.nombre,
      vereda: productor.vereda,
    })
    this.#catalogo.agregar(producto)
    await this.#persistir()
    return producto
  }

  async actualizarProducto(productor, id, datos) {
    this.#exigirProductor(productor)
    const producto = this.#catalogo.buscarPorId(id)
    if (producto.productorId !== productor.id) {
      throw new ErrorDeNegocio(
        'Solo el productor dueño puede modificar este producto.',
      )
    }
    producto.actualizar(datos)
    await this.#persistir()
    return producto
  }

  async desactivarProducto(productor, id) {
    this.#exigirProductor(productor)
    const producto = this.#catalogo.buscarPorId(id)
    if (producto.productorId !== productor.id) {
      throw new ErrorDeNegocio(
        'Solo el productor dueño puede desactivar este producto.',
      )
    }
    producto.desactivar()
    await this.#persistir()
    return producto
  }

  async actualizarPerfil(productor, datos) {
    this.#exigirProductor(productor)
    productor.actualizarPerfil(datos)
    await this.#persistir()
    return productor
  }

  async agregarAlCarrito(consumidor, productoId, cantidad) {
    this.#exigirConsumidor(consumidor)
    const producto = this.#catalogo.buscarPorId(productoId)
    consumidor.carrito.agregar(producto, cantidad)
    await this.#persistir()
    return consumidor.carrito
  }

  async quitarDelCarrito(consumidor, indice) {
    this.#exigirConsumidor(consumidor)
    consumidor.carrito.quitar(indice)
    await this.#persistir()
    return consumidor.carrito
  }

  async confirmarSolicitud(consumidor, datos = {}) {
    this.#exigirConsumidor(consumidor)
    const carrito = consumidor.carrito
    if (carrito.vacio) {
      throw new ErrorDeNegocio(
        'La solicitud está vacía. Agregue productos del catálogo.',
      )
    }
    const nombre = validarTexto(
      datos.nombre ?? consumidor.nombre,
      'nombre de quien recibe',
    )
    const direccion = validarTexto(datos.direccion, 'dirección')
    const telefono = validarTexto(datos.telefono, 'teléfono')
    const entrega = datos.entrega ?? 'Domicilio'
    let id = siguienteId(this.#solicitudes)
    const creadas = []
    for (const [productorId, items] of carrito.agruparPorProductor()) {
      const solicitud = new Solicitud({
        id: id++,
        items,
        consumidorId: consumidor.id,
        consumidor: nombre,
        productorId,
        fecha: fechaCorta(this.#ahora()),
        entrega,
        direccion,
        telefono,
      })
      this.#solicitudes.push(solicitud)
      creadas.push(solicitud)
    }
    carrito.vaciar()
    await this.#persistir()
    return creadas
  }

  solicitudesDeConsumidor(consumidor) {
    this.#exigirConsumidor(consumidor)
    return this.#solicitudes
      .filter((solicitud) => solicitud.consumidorId === consumidor.id)
      .sort((a, b) => b.id - a.id)
  }

  solicitudesDeProductor(productor) {
    this.#exigirProductor(productor)
    return this.#solicitudes
      .filter((solicitud) => solicitud.productorId === productor.id)
      .sort((a, b) => b.id - a.id)
  }

  async responderSolicitud(productor, id, aceptar) {
    this.#exigirProductor(productor)
    const solicitud = this.#solicitudes.find(
      (item) => item.id === Number(id),
    )
    if (!solicitud) {
      throw new ErrorDeNegocio(`La solicitud #${id} no existe.`)
    }
    if (solicitud.productorId !== productor.id) {
      throw new ErrorDeNegocio(
        'Solo el productor destinatario puede responder esta solicitud.',
      )
    }
    if (aceptar) solicitud.aceptar()
    else solicitud.rechazar()
    await this.#persistir()
    return solicitud
  }

  ventasEstimadas(productor) {
    return this.solicitudesDeProductor(productor)
      .filter((solicitud) => solicitud.estado !== ESTADO.RECHAZADA)
      .reduce((total, solicitud) => total + solicitud.total, 0)
  }

  exportarSolicitudesCsv(productor) {
    return solicitudesACsv(this.solicitudesDeProductor(productor))
  }
}

export { PRODUCTOS_SEMILLA, USUARIOS_SEMILLA }
