import { Tienda } from './dominio/tienda.js'
import { RepositorioMemoria } from './persistencia/repositorio.js'
import { ESTADO, ORDENES, ROL } from './dominio/constantes.js'
import { dinero } from './dominio/utilidades.js'
import {
  detalleProducto,
  subtitulo,
  tablaCarrito,
  tablaProductos,
  tablaSolicitudes,
  titulo,
} from './interfaz/consola.js'

const reloj = () => new Date('2026-12-13T10:00:00')
const tienda = await new Tienda({
  repositorio: new RepositorioMemoria(),
  ahora: reloj,
}).iniciar()

titulo('Demostración guiada · AgriMarket POO')
console.log('Recorrido completo del MVP sin interacción manual.\n')

subtitulo('Paso 1. Catálogo ordenado por nombre')
tablaProductos(tienda.listarProductos({ orden: ORDENES.NOMBRE }))

subtitulo('Paso 2. Búsqueda de "plátano"')
tablaProductos(tienda.listarProductos({ texto: 'plátano' }))

subtitulo('Paso 3. Registro de una consumidora')
const consumidor = await tienda.registrar({
  nombre: 'Laura Restrepo',
  email: 'laura@ejemplo.com',
  clave: 'agrimarket',
  rol: ROL.CONSUMIDOR,
})
console.log(`Cuenta creada: ${consumidor.describir()}`)

subtitulo('Paso 4. Inicio de sesión')
const sesion = tienda.autenticar('laura@ejemplo.com', 'agrimarket')
console.log(`Sesión iniciada: ${sesion.nombre} (${sesion.rol})`)

subtitulo('Paso 5. Detalle del producto 1')
detalleProducto(tienda.obtenerProducto(1))

subtitulo('Paso 6. Productos agregados a la solicitud')
await tienda.agregarAlCarrito(consumidor, 1, 2)
await tienda.agregarAlCarrito(consumidor, 4, 1)
tablaCarrito(consumidor.carrito)

subtitulo('Paso 7. Confirmación de la solicitud')
const solicitudes = await tienda.confirmarSolicitud(consumidor, {
  nombre: 'Laura Restrepo',
  direccion: 'Calle 5 # 8-12, Purísima',
  telefono: '3001234567',
  entrega: 'Domicilio',
})
console.log(
  `Se generaron ${solicitudes.length} solicitudes (una por productor).`,
)
tablaSolicitudes(solicitudes)

subtitulo('Paso 8. Panel del productor José Ramón')
const productor = tienda.autenticar('jose@ejemplo.com', '123456')
console.log(`Productor: ${productor.describir()}`)
console.log(`Ventas estimadas: ${dinero(tienda.ventasEstimadas(productor))}`)
tablaProductos(tienda.productosDe(productor.id), { mostrarEstado: true })
const recibidas = tienda.solicitudesDeProductor(productor)
tablaSolicitudes(recibidas)

subtitulo('Paso 9. Respuesta a la solicitud')
const pendiente = recibidas.find(
  (solicitud) => solicitud.estado === ESTADO.PENDIENTE,
)
if (pendiente) {
  const respondida = await tienda.responderSolicitud(
    productor,
    pendiente.id,
    true,
  )
  console.log(
    `Solicitud #${respondida.id} respondida: ${respondida.estado}.`,
  )
}

subtitulo('Paso 10. Historial de la consumidora')
tablaSolicitudes(tienda.solicitudesDeConsumidor(consumidor))

subtitulo('Paso 11. Exportación de solicitudes a CSV')
console.log(tienda.exportarSolicitudesCsv(productor))

subtitulo('Paso 12. Validación de credenciales')
try {
  tienda.autenticar('jose@ejemplo.com', 'incorrecta')
} catch (error) {
  console.log(`[!] ${error.message}`)
}

console.log('\nDemostración finalizada correctamente.')
