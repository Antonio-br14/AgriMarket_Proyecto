import { describe, it, expect } from 'vitest'
import { actualizarProducto, crearProducto, eliminarProducto } from './productos'

const PRODUCTOR = { nombre: 'José Ramón', vereda: 'El Naranjal' }

describe('crearProducto', () => {
  it('asigna identificador, productor y vereda', () => {
    const producto = crearProducto({ nombre: 'Yuca', precio: 1800 }, PRODUCTOR)
    expect(producto.nombre).toBe('Yuca')
    expect(producto.productor).toBe('José Ramón')
    expect(producto.vereda).toBe('El Naranjal')
    expect(producto.id).toBeTypeOf('number')
  })
})

describe('actualizarProducto', () => {
  it('modifica solo el producto indicado', () => {
    const productos = [
      { id: 1, nombre: 'Yuca', precio: 1800 },
      { id: 2, nombre: 'Maíz', precio: 2200 },
    ]
    const resultado = actualizarProducto(productos, 2, { precio: 2400 })
    expect(resultado[0].precio).toBe(1800)
    expect(resultado[1].precio).toBe(2400)
    expect(productos[1].precio).toBe(2200)
  })
})

describe('eliminarProducto', () => {
  it('quita el producto por identificador', () => {
    const productos = [{ id: 1 }, { id: 2 }]
    expect(eliminarProducto(productos, 1)).toEqual([{ id: 2 }])
    expect(productos).toHaveLength(2)
  })
})
