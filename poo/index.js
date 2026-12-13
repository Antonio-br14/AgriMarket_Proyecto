import { createInterface } from 'node:readline/promises'
import { stdin, stdout } from 'node:process'
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

import { Tienda } from './dominio/tienda.js'
import { RepositorioArchivo } from './persistencia/repositorio.js'
import {
  CATEGORIAS,
  ENTREGAS,
  ESTADO,
  ORDENES,
  ROL,
} from './dominio/constantes.js'
import { dinero } from './dominio/utilidades.js'
import {
  detalleProducto,
  linea,
  subtitulo,
  tablaCarrito,
  tablaProductos,
  tablaSolicitudes,
  titulo,
} from './interfaz/consola.js'

const rutaDatos = fileURLToPath(new URL('./datos/agrimarket.json', import.meta.url))
const carpetaDatos = fileURLToPath(new URL('./datos/', import.meta.url))

const tienda = await new Tienda({
  repositorio: new RepositorioArchivo(rutaDatos),
}).iniciar()

const rl = createInterface({ input: stdin, output: stdout })

async function preguntar(texto, porDefecto = '') {
  const sufijo = porDefecto ? ` [${porDefecto}]` : ''
  const respuesta = (await rl.question(`${texto}${sufijo}: `)).trim()
  return respuesta || porDefecto
}

async function pausar() {
  await rl.question('\nPresione Enter para continuar...')
}

async function registrarme() {
  subtitulo('Crear cuenta')
  const nombre = await preguntar('Nombre completo')
  const email = await preguntar('Correo')
  const clave = await preguntar('Contraseña (mínimo 6 caracteres)')
  const rol = await preguntar('Rol (consumidor/productor)', ROL.CONSUMIDOR)
  let finca
  let vereda
  if (rol === ROL.PRODUCTOR) {
    finca = await preguntar('Finca', 'Finca sin nombre')
    vereda = await preguntar('Vereda', 'Sin vereda')
  }
  const usuario = await tienda.registrar({
    nombre,
    email,
    clave,
    rol,
    finca,
    vereda,
  })
  console.log(`\nCuenta creada para ${usuario.nombre}. Ya puede ingresar.`)
}

async function iniciarSesion() {
  subtitulo('Ingresar')
  const email = await preguntar('Correo')
  const clave = await preguntar('Contraseña')
  const usuario = tienda.autenticar(email, clave)
  console.log(`\nBienvenido(a), ${usuario.nombre}. Rol: ${usuario.rol}.`)
  if (usuario.rol === ROL.PRODUCTOR) {
    await menuProductor(usuario)
  } else {
    await menuConsumidor(usuario)
  }
}

async function verCatalogo() {
  const texto = await preguntar('Buscar producto o productor (Enter para todos)')
  const categoria = await preguntar(
    `Categoría (${['Todos', ...CATEGORIAS].join('/')})`,
    'Todos',
  )
  const orden = await preguntar(
    `Orden (${Object.values(ORDENES).join('/')})`,
    ORDENES.RELEVANCIA,
  )
  tablaProductos(tienda.listarProductos({ texto, categoria, orden }))
}

async function agregarDesdeDetalle(consumidor) {
  const id = await preguntar('ID del producto')
  const producto = tienda.obtenerProducto(id)
  detalleProducto(producto)
  const respuesta = await preguntar('¿Agregar a la solicitud? (s/n)', 's')
  if (respuesta.toLowerCase() !== 's') return
  const cantidad = await preguntar('Cantidad', '1')
  await tienda.agregarAlCarrito(consumidor, producto.id, Number(cantidad))
  console.log(`\n${producto.nombre} agregado a la solicitud.`)
}

async function confirmarSolicitud(consumidor) {
  tablaCarrito(consumidor.carrito)
  if (consumidor.carrito.vacio) return
  const nombre = await preguntar('Nombre de quien recibe', consumidor.nombre)
  const direccion = await preguntar('Dirección de entrega')
  const telefono = await preguntar('Teléfono de contacto')
  const entrega = await preguntar(
    `Forma de entrega (${ENTREGAS.join('/')})`,
    ENTREGAS[0],
  )
  const creadas = await tienda.confirmarSolicitud(consumidor, {
    nombre,
    direccion,
    telefono,
    entrega,
  })
  console.log(
    `\nSolicitud(es) registrada(s): ${creadas
      .map((solicitud) => `#${solicitud.id}`)
      .join(', ')}`,
  )
  tablaSolicitudes(creadas)
}

async function menuConsumidor(consumidor) {
  let activo = true
  while (activo) {
    linea('-')
    console.log(`Menú consumidor · ${consumidor.nombre}`)
    console.log(
      '1) Catálogo  2) Ver detalle y agregar  3) Mi solicitud  4) Confirmar  5) Mis solicitudes  0) Cerrar sesión',
    )
    const opcion = await preguntar('Opción')
    try {
      switch (opcion) {
        case '1':
          await verCatalogo()
          break
        case '2':
          await agregarDesdeDetalle(consumidor)
          break
        case '3':
          tablaCarrito(consumidor.carrito)
          break
        case '4':
          await confirmarSolicitud(consumidor)
          break
        case '5':
          tablaSolicitudes(tienda.solicitudesDeConsumidor(consumidor))
          break
        case '0':
          activo = false
          console.log('Sesión cerrada.')
          break
        default:
          console.log('Opción no válida.')
      }
    } catch (error) {
      console.log(`\n[!] ${error.message}`)
    }
    if (activo && opcion !== '0') await pausar()
  }
}

async function panelProductor(productor) {
  const productos = tienda.productosDe(productor.id)
  const solicitudes = tienda.solicitudesDeProductor(productor)
  subtitulo(`Panel de ${productor.describir()}`)
  console.log(`Productos publicados: ${productos.length}`)
  console.log(`Solicitudes recibidas: ${solicitudes.length}`)
  console.log(`Ventas estimadas: ${dinero(tienda.ventasEstimadas(productor))}`)
  subtitulo('Mis productos')
  tablaProductos(productos, { mostrarEstado: true })
  subtitulo('Solicitudes recibidas')
  tablaSolicitudes(solicitudes)
  const pendientes = solicitudes.filter(
    (solicitud) => solicitud.estado === ESTADO.PENDIENTE,
  )
  if (!pendientes.length) return
  const id = await preguntar('ID de solicitud a responder (Enter para omitir)')
  if (!id) return
  const decision = await preguntar('¿Aceptar (a) o rechazar (r)?', 'a')
  await tienda.responderSolicitud(
    productor,
    Number(id),
    decision.toLowerCase() !== 'r',
  )
  console.log('Solicitud actualizada.')
}

async function publicarProducto(productor) {
  subtitulo('Publicar producto')
  const nombre = await preguntar('Nombre del producto')
  const categoria = await preguntar(
    `Categoría (${CATEGORIAS.join('/')})`,
    CATEGORIAS[0],
  )
  const unidad = await preguntar('Unidad (kg/unidad/bulto/docena)', 'kg')
  const precio = await preguntar('Precio', '2500')
  const cantidad = await preguntar('Cantidad disponible', '50')
  const desc = await preguntar('Descripción')
  const emoji = await preguntar('Emoji o imagen', '🌽')
  const producto = await tienda.publicar(productor, {
    nombre,
    categoria,
    unidad,
    precio: Number(precio),
    cantidad: Number(cantidad),
    desc,
    emoji,
  })
  console.log(`\nProducto #${producto.id} publicado en el catálogo.`)
}

async function editarProducto(productor) {
  const id = await preguntar('ID del producto a editar')
  const producto = tienda.obtenerProducto(id)
  if (producto.productorId !== productor.id) {
    throw new Error('Solo el productor dueño puede modificar este producto.')
  }
  detalleProducto(producto)
  const nombre = await preguntar('Nombre', producto.nombre)
  const categoria = await preguntar('Categoría', producto.categoria)
  const unidad = await preguntar('Unidad', producto.unidad)
  const precio = await preguntar('Precio', String(producto.precio))
  const cantidad = await preguntar('Cantidad', String(producto.cantidad))
  const desc = await preguntar('Descripción', producto.desc)
  const emoji = await preguntar('Emoji', producto.emoji)
  await tienda.actualizarProducto(productor, producto.id, {
    nombre,
    categoria,
    unidad,
    precio: Number(precio),
    cantidad: Number(cantidad),
    desc,
    emoji,
  })
  console.log('\nProducto actualizado.')
}

async function desactivarProducto(productor) {
  const id = await preguntar('ID del producto a desactivar')
  const producto = tienda.obtenerProducto(id)
  const confirmacion = await preguntar(
    `¿Desactivar "${producto.nombre}"? (s/n)`,
    'n',
  )
  if (confirmacion.toLowerCase() !== 's') {
    console.log('Operación cancelada.')
    return
  }
  await tienda.desactivarProducto(productor, producto.id)
  console.log('\nProducto desactivado; ya no aparece en el catálogo.')
}

async function editarPerfil(productor) {
  subtitulo('Perfil del productor')
  const finca = await preguntar('Finca', productor.finca)
  const vereda = await preguntar('Vereda', productor.vereda)
  const telefono = await preguntar('Teléfono', productor.telefono || '')
  await tienda.actualizarPerfil(productor, { finca, vereda, telefono })
  console.log('\nPerfil actualizado.')
}

async function exportarSolicitudes(productor) {
  const csv = tienda.exportarSolicitudesCsv(productor)
  await mkdir(carpetaDatos, { recursive: true })
  const archivo = join(carpetaDatos, `solicitudes-productor-${productor.id}.csv`)
  await writeFile(archivo, csv, 'utf8')
  console.log(`\nSolicitudes exportadas en: ${archivo}`)
}

async function menuProductor(productor) {
  let activo = true
  while (activo) {
    linea('-')
    console.log(`Menú productor · ${productor.describir()}`)
    console.log(
      '1) Panel  2) Publicar  3) Editar  4) Desactivar  5) Solicitudes  6) Exportar CSV  7) Perfil  0) Cerrar sesión',
    )
    const opcion = await preguntar('Opción')
    try {
      switch (opcion) {
        case '1':
          await panelProductor(productor)
          break
        case '2':
          await publicarProducto(productor)
          break
        case '3':
          await editarProducto(productor)
          break
        case '4':
          await desactivarProducto(productor)
          break
        case '5':
          tablaSolicitudes(tienda.solicitudesDeProductor(productor))
          break
        case '6':
          await exportarSolicitudes(productor)
          break
        case '7':
          await editarPerfil(productor)
          break
        case '0':
          activo = false
          console.log('Sesión cerrada.')
          break
        default:
          console.log('Opción no válida.')
      }
    } catch (error) {
      console.log(`\n[!] ${error.message}`)
    }
    if (activo && opcion !== '0') await pausar()
  }
}

async function main() {
  titulo('AgriMarket · Implementación POO en consola')
  console.log('Comercialización directa de productos agrícolas · Purísima, Córdoba')
  let salir = false
  while (!salir) {
    linea('-')
    console.log('1) Ingresar  2) Registrarme  3) Ver catálogo  0) Salir')
    const opcion = await preguntar('Opción')
    try {
      switch (opcion) {
        case '1':
          await iniciarSesion()
          break
        case '2':
          await registrarme()
          break
        case '3':
          await verCatalogo()
          break
        case '0':
          salir = true
          break
        default:
          console.log('Opción no válida.')
      }
    } catch (error) {
      console.log(`\n[!] ${error.message}`)
    }
    if (!salir && opcion !== '1') await pausar()
  }
  console.log('\nGracias por usar AgriMarket.')
  rl.close()
}

main().catch((error) => {
  console.error(`Error inesperado: ${error.message}`)
  process.exitCode = 1
})
