import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { RepositorioArchivo } from '../persistencia/repositorio.js'
import { Tienda } from '../dominio/tienda.js'

async function conCarpetaTemporal(prueba) {
  const carpeta = await mkdtemp(join(tmpdir(), 'agrimarket-'))
  try {
    await prueba(carpeta)
  } finally {
    await rm(carpeta, { recursive: true, force: true })
  }
}

test('RepositorioArchivo: guarda y recupera el estado', async () => {
  await conCarpetaTemporal(async (carpeta) => {
    const repositorio = new RepositorioArchivo(join(carpeta, 'datos.json'))
    assert.equal(await repositorio.cargar(), null)
    await repositorio.guardar({ version: 1, lista: [1, 2, 3] })
    assert.deepEqual(await repositorio.cargar(), {
      version: 1,
      lista: [1, 2, 3],
    })
  })
})

test('Tienda: persiste y recupera usuarios, productos y carrito', async () => {
  await conCarpetaTemporal(async (carpeta) => {
    const ruta = join(carpeta, 'agrimarket.json')
    const primera = await new Tienda({
      repositorio: new RepositorioArchivo(ruta),
    }).iniciar()
    const consumidor = primera.autenticar('maria@ejemplo.com', '123456')
    await primera.agregarAlCarrito(consumidor, 1, 3)

    const segunda = await new Tienda({
      repositorio: new RepositorioArchivo(ruta),
    }).iniciar()
    const recuperado = segunda.autenticar('maria@ejemplo.com', '123456')
    assert.equal(segunda.catalogo.productos.length, 7)
    assert.equal(segunda.usuarios.length, 5)
    assert.equal(recuperado.carrito.items.length, 1)
    assert.equal(recuperado.carrito.items[0].cantidad, 3)
  })
})
