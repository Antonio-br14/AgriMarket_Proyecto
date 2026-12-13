import test from 'node:test'
import assert from 'node:assert/strict'

import { Consumidor, Productor } from '../dominio/persona.js'
import { Producto } from '../dominio/producto.js'
import { Carrito } from '../dominio/carrito.js'
import { Solicitud } from '../dominio/solicitud.js'
import { Catalogo } from '../dominio/catalogo.js'
import { ESTADO, ORDENES, ROL } from '../dominio/constantes.js'
import {
  ErrorDeNegocio,
  ErrorDeValidacion,
  NoEncontrado,
} from '../dominio/errores.js'

const crearProducto = (extra = {}) =>
  new Producto({
    id: 1,
    nombre: 'Plátano hartón',
    categoria: 'Frutas',
    precio: 2500,
    unidad: 'kg',
    cantidad: 10,
    desc: 'Fresco',
    emoji: '🍌',
    productorId: 2,
    productor: 'José Ramón',
    vereda: 'El Naranjal',
    ...extra,
  })

test('Persona: encapsula la clave y define el rol en las subclases', () => {
  const productor = new Productor({
    id: 2,
    nombre: 'José Ramón',
    email: 'jose@ejemplo.com',
    clave: '123456',
    finca: 'Finca El Naranjal',
    vereda: 'El Naranjal',
  })
  assert.equal(productor.rol, ROL.PRODUCTOR)
  assert.match(productor.describir(), /Finca El Naranjal/)
  assert.equal(productor.verificarClave('123456'), true)
  assert.equal(productor.verificarClave('incorrecta'), false)
  assert.equal(productor.toJSON().claveHash.length, 64)
  assert.equal('clave' in productor.toJSON(), false)
})

test('Persona: el consumidor hereda y sobrescribe describir', () => {
  const consumidor = new Consumidor({
    id: 1,
    nombre: 'María Fernanda',
    email: 'maria@ejemplo.com',
    clave: '123456',
  })
  assert.equal(consumidor.rol, ROL.CONSUMIDOR)
  assert.equal(consumidor.describir(), 'María Fernanda <maria@ejemplo.com>')
  assert.equal(consumidor.carrito.vacio, true)
})

test('Persona: valida el correo electrónico', () => {
  assert.throws(
    () =>
      new Consumidor({
        id: 1,
        nombre: 'Sin correo',
        email: 'correo-invalido',
        clave: '123456',
      }),
    ErrorDeValidacion,
  )
})

test('Producto: valida precio, categoría, unidad y disponibilidad', () => {
  assert.throws(() => crearProducto({ precio: 0 }), ErrorDeValidacion)
  assert.throws(() => crearProducto({ precio: 2.5 }), ErrorDeValidacion)
  assert.throws(() => crearProducto({ categoria: 'Postres' }), ErrorDeValidacion)
  assert.throws(() => crearProducto({ unidad: 'litro' }), ErrorDeValidacion)
  const agotado = crearProducto({ cantidad: 0 })
  assert.equal(agotado.disponible, false)
})

test('Producto: actualizar y desactivar cambian el estado', () => {
  const producto = crearProducto()
  producto.actualizar({ precio: 3000, cantidad: 5 })
  assert.equal(producto.precio, 3000)
  assert.equal(producto.cantidad, 5)
  producto.desactivar()
  assert.equal(producto.activo, false)
  assert.equal(producto.disponible, false)
})

test('Carrito: agrega, acumula, calcula total y quita artículos', () => {
  const carrito = new Carrito()
  const producto = crearProducto()
  carrito.agregar(producto, 2)
  carrito.agregar(producto, 3)
  assert.equal(carrito.items.length, 1)
  assert.equal(carrito.items[0].cantidad, 5)
  assert.equal(carrito.total, 12500)
  assert.equal(carrito.cantidadProductos, 5)
  carrito.quitar(0)
  assert.equal(carrito.vacio, true)
})

test('Carrito: rechaza productos no disponibles y agrupa por productor', () => {
  const carrito = new Carrito()
  assert.throws(() => carrito.agregar(crearProducto({ cantidad: 0 }), 1), ErrorDeNegocio)
  carrito.agregar(crearProducto({ id: 1, productorId: 2 }), 1)
  carrito.agregar(
    crearProducto({ id: 4, nombre: 'Lechuga', productorId: 5, unidad: 'unidad' }),
    2,
  )
  const grupos = carrito.agruparPorProductor()
  assert.equal(grupos.size, 2)
  assert.equal(grupos.get(5)[0].cantidad, 2)
})

test('Solicitud: calcula total, cambia de estado y bloquea dobles respuestas', () => {
  const carrito = new Carrito()
  carrito.agregar(crearProducto(), 2)
  const solicitud = new Solicitud({
    id: 10,
    items: carrito.items,
    consumidorId: 1,
    consumidor: 'María Fernanda',
    productorId: 2,
    fecha: '13/12/2026',
    entrega: 'Domicilio',
    direccion: 'Calle 5 # 8-12',
    telefono: '3001234567',
  })
  assert.equal(solicitud.total, 5000)
  assert.equal(solicitud.estado, ESTADO.PENDIENTE)
  assert.match(solicitud.resumen, /2 kg Plátano hartón/)
  solicitud.aceptar()
  assert.equal(solicitud.estado, ESTADO.ACEPTADA)
  assert.throws(() => solicitud.rechazar(), ErrorDeNegocio)
})

test('Solicitud: exige productos y una forma de entrega válida', () => {
  assert.throws(
    () =>
      new Solicitud({
        id: 1,
        items: [],
        consumidorId: 1,
        consumidor: 'María',
        productorId: 2,
        direccion: 'Calle 1',
        telefono: '300',
      }),
    ErrorDeNegocio,
  )
  assert.throws(
    () =>
      new Solicitud({
        id: 1,
        items: new Carrito().agregar(crearProducto(), 1).items,
        consumidorId: 1,
        consumidor: 'María',
        productorId: 2,
        entrega: 'Dron',
        direccion: 'Calle 1',
        telefono: '300',
      }),
    ErrorDeValidacion,
  )
})

test('Catálogo: filtra, busca, ordena y consulta por productor', () => {
  const catalogo = new Catalogo([
    crearProducto({ id: 1, nombre: 'Plátano', precio: 2500, productorId: 2 }),
    crearProducto({
      id: 2,
      nombre: 'Lechuga',
      categoria: 'Hortalizas',
      unidad: 'unidad',
      precio: 1500,
      productorId: 5,
      productor: 'Ana Gómez',
    }),
    crearProducto({
      id: 3,
      nombre: 'Cacao',
      categoria: 'Otros',
      precio: 8000,
      productorId: 2,
    }),
    crearProducto({
      id: 4,
      nombre: 'Yuca',
      categoria: 'Tubérculos',
      precio: 1800,
      productorId: 3,
      productor: 'María López',
    }),
  ])

  assert.deepEqual(
    catalogo.listar({ categoria: 'Frutas' }).map((p) => p.nombre),
    ['Plátano'],
  )
  assert.deepEqual(
    catalogo.listar({ texto: 'josé' }).map((p) => p.nombre),
    ['Plátano', 'Cacao'],
  )
  assert.deepEqual(
    catalogo.listar({ orden: ORDENES.PRECIO_ASC }).map((p) => p.nombre),
    ['Lechuga', 'Yuca', 'Plátano', 'Cacao'],
  )
  assert.deepEqual(
    catalogo.listar({ orden: ORDENES.NOMBRE }).map((p) => p.nombre),
    ['Cacao', 'Lechuga', 'Plátano', 'Yuca'],
  )
  assert.equal(catalogo.deProductor(2).length, 2)
  assert.throws(() => catalogo.buscarPorId(99), NoEncontrado)
})
