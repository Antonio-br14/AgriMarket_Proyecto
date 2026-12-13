import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'

const aqui = dirname(fileURLToPath(import.meta.url))
const raiz = resolve(aqui, '..', '..')
const plantilla = await readFile(join(aqui, 'plantilla.html'), 'utf8')

const escapar = (texto) =>
  texto
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')

const patron = /\{\{(CODIGO|TEXTO):([^}]+)\}\}/g
const piezas = []
let ultimo = 0
let bloques = 0

for (const coincidencia of plantilla.matchAll(patron)) {
  piezas.push(plantilla.slice(ultimo, coincidencia.index))

  const [ruta, inicio, fin] = coincidencia[2].split(':')
  const archivo = join(raiz, ruta)
  let contenido = await readFile(archivo, 'utf8')

  if (inicio) {
    const lineas = contenido.split(/\r?\n/)
    const desde = Math.max(0, Number(inicio) - 1)
    const hasta = fin ? Number(fin) : lineas.length
    contenido = lineas.slice(desde, hasta).join('\n')
  }

  const clase = coincidencia[1] === 'CODIGO' ? 'code' : 'terminal'
  piezas.push(`<pre class="${clase}">${escapar(contenido)}</pre>`)
  bloques++
  ultimo = coincidencia.index + coincidencia[0].length
}

piezas.push(plantilla.slice(ultimo))
const html = piezas.join('')

const pendientes = html.match(/\{\{[^}]+\}\}/g)
if (pendientes) {
  throw new Error(`Quedaron marcadores sin reemplazar: ${pendientes.join(', ')}`)
}

const salida = join(raiz, 'docs', 'Actividad5_Implementacion_AgriMarket.html')
await writeFile(salida, html, 'utf8')

console.log(`HTML generado: ${salida}`)
console.log(`Bloques de código/salida reemplazados: ${bloques}`)
console.log(`Tamaño: ${(Buffer.byteLength(html, 'utf8') / 1024).toFixed(1)} KB`)
