import test from 'node:test'
import assert from 'node:assert/strict'

import { Tienda } from '../dominio/tienda.js'
import { RepositorioMemoria } from '../persistencia/repositorio.js'
import { ESTADO, ROL } from '../dominio/constantes.js'
import {
  ErrorDeAutenticacion,
  ErrorDeNegocio,
  ErrorDeValidacion,
} from '../dominio/errores.js'

const crearTienda = () =>
  new Tienda({
    repositorio: new RepositorioMemoria(),
    ahora: () => new Date('2026-12-13T10:00:00'),
  }).iniciar()

test('Tienda: inicia con datos semilla coherentes', async () => {
  const tienda = await crearTienda()
  assert.equal(tienda.usuarios.length, 5)
  assert.equal(tienda.catalogo.productos.length, 7)
  assert.equal(tienda.solicitudes.length, 0)
  const jose = tienda.autenticar('jose@ejemplo.com', '123456')
  assert.equal(jose.rol, ROL.PRODUCTOR)
  assert.equal(tienda.productosDe(jose.id).length, 2)
})

test('Tienda: autentica y rechaza credenciales incorrectas', async () => {
  const tienda = await crearTienda()
  const consumidor = tienda.autenticar('maria@ejemplo.com', '123456')
  assert.equal(consumidor.nombre, 'María Fernanda')
  assert.throws(
    () => tienda.autenticar('maria@ejemplo.com', 'incorrecta'),
    ErrorDeAutenticacion,
  )
  assert.throws(
    () => tienda.autenticar('noexiste@ejemplo.com', '123456'),
    ErrorDeAutenticacion,
  )
})

test('Tienda: registra usuarios y evita correos duplicados', async () => {
  const tienda = await crearTienda()
  const usuario = await tienda.registrar({
    nombre: 'Laura Restrepo',
    email: 'laura@ejemplo.com',
    clave: 'agrimarket',
    rol: ROL.CONSUMIDOR,
  })
  assert.equal(usuario.id, 6)
  assert.equal(tienda.usuarios.length, 6)
  await assert.rejects(
    () =>
      tienda.registrar({
        nombre: 'Otra Laura',
        email: 'laura@ejemplo.com',
        clave: 'agrimarket',
      }),
    ErrorDeValidacion,
  )
})

test('Tienda: publica productos y protege la propiedad', async () => {
  const tienda = await crearTienda()
  const jose = tienda.autenticar('jose@ejemplo.com', '123456')
  const ana = tienda.autenticar('ana@ejemplo.com', '123456')
  const consumidor = tienda.autenticar('maria@ejemplo.com', '123456')

  const producto = await tienda.publicar(jose, {
    nombre: 'Aguacate',
    categoria: 'Frutas',
    unidad: 'kg',
    precio: 4000,
    cantidad: 25,
    desc: 'Aguacate criollo',
    emoji: '🥑',
  })
  assert.equal(producto.productor, 'José Ramón')
  assert.equal(producto.productorId, jose.id)
  assert.equal(tienda.productosDe(jose.id).length, 3)

  await assert.rejects(
    () => tienda.actualizarProducto(ana, producto.id, { precio: 1000 }),
    ErrorDeNegocio,
  )
  await assert.rejects(
    () => tienda.desactivarProducto(ana, producto.id),
    ErrorDeNegocio,
  )
  await assert.rejects(
    () =>
      tienda.publicar(consumidor, {
        nombre: 'No permitido',
        categoria: 'Frutas',
        unidad: 'kg',
        precio: 1,
        cantidad: 1,
        productor: 'x',
        vereda: 'x',
      }),
    ErrorDeNegocio,
  )

  await tienda.actualizarProducto(jose, producto.id, { precio: 4500 })
  assert.equal(tienda.obtenerProducto(producto.id).precio, 4500)
  await tienda.desactivarProducto(jose, producto.id)
  assert.equal(tienda.obtenerProducto(producto.id).disponible, false)
})

test('Tienda: actualiza el perfil solo de productores', async () => {
  const tienda = await crearTienda()
  const jose = tienda.autenticar('jose@ejemplo.com', '123456')
  const consumidor = tienda.autenticar('maria@ejemplo.com', '123456')

  await tienda.actualizarPerfil(jose, {
    finca: 'Finca El Progreso',
    vereda: 'La Palma',
    telefono: '3001112233',
  })
  assert.equal(jose.finca, 'Finca El Progreso')
  assert.equal(jose.vereda, 'La Palma')
  assert.equal(jose.telefono, '3001112233')

  await assert.rejects(
    () => tienda.actualizarPerfil(consumidor, { finca: 'No permitido' }),
    ErrorDeNegocio,
  )
})

test('Tienda: confirma solicitudes agrupadas por productor', async () => {
  const tienda = await crearTienda()
  const consumidor = tienda.autenticar('maria@ejemplo.com', '123456')
  const jose = tienda.autenticar('jose@ejemplo.com', '123456')
  const ana = tienda.autenticar('ana@ejemplo.com', '123456')

  await tienda.agregarAlCarrito(consumidor, 1, 2)
  await tienda.agregarAlCarrito(consumidor, 4, 1)
  assert.equal(consumidor.carrito.total, 6500)

  const creadas = await tienda.confirmarSolicitud(consumidor, {
    direccion: 'Calle 5 # 8-12',
    telefono: '3001234567',
    entrega: 'Domicilio',
  })
  assert.equal(creadas.length, 2)
  assert.equal(consumidor.carrito.vacio, true)

  const deJose = tienda.solicitudesDeProductor(jose)
  const deAna = tienda.solicitudesDeProductor(ana)
  assert.equal(deJose.length, 1)
  assert.equal(deAna.length, 1)
  assert.equal(deJose[0].total, 5000)
  assert.equal(deAna[0].total, 1500)
  assert.equal(tienda.solicitudesDeConsumidor(consumidor).length, 2)
})

test('Tienda: impide confirmar una solicitud vacía', async () => {
  const tienda = await crearTienda()
  const consumidor = tienda.autenticar('maria@ejemplo.com', '123456')
  await assert.rejects(
    () =>
      tienda.confirmarSolicitud(consumidor, {
        direccion: 'Calle 1',
        telefono: '300',
      }),
    ErrorDeNegocio,
  )
})

test('Tienda: responde solicitudes solo el productor destinatario', async () => {
  const tienda = await crearTienda()
  const consumidor = tienda.autenticar('maria@ejemplo.com', '123456')
  const jose = tienda.autenticar('jose@ejemplo.com', '123456')
  const ana = tienda.autenticar('ana@ejemplo.com', '123456')

  await tienda.agregarAlCarrito(consumidor, 1, 2)
  const [solicitud] = await tienda.confirmarSolicitud(consumidor, {
    direccion: 'Calle 1',
    telefono: '300',
  })

  await assert.rejects(
    () => tienda.responderSolicitud(ana, solicitud.id, true),
    ErrorDeNegocio,
  )
  const aceptada = await tienda.responderSolicitud(jose, solicitud.id, true)
  assert.equal(aceptada.estado, ESTADO.ACEPTADA)
  await assert.rejects(
    () => tienda.responderSolicitud(jose, solicitud.id, true),
    ErrorDeNegocio,
  )
  assert.equal(tienda.ventasEstimadas(jose), 5000)
})

test('Tienda: exporta las solicitudes del productor a CSV', async () => {
  const tienda = await crearTienda()
  const consumidor = tienda.autenticar('maria@ejemplo.com', '123456')
  const jose = tienda.autenticar('jose@ejemplo.com', '123456')
  await tienda.agregarAlCarrito(consumidor, 1, 2)
  await tienda.confirmarSolicitud(consumidor, {
    nombre: 'María, "la jefa"',
    direccion: 'Calle 5, casa 8',
    telefono: '3001234567',
  })
  const csv = tienda.exportarSolicitudesCsv(jose)
  assert.match(csv, /ID,Fecha,Consumidor/)
  assert.match(csv, /"María, ""la jefa"""/)
  assert.match(csv, /Plátano hartón/)
})
