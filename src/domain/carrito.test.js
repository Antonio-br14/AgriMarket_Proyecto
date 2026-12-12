import { describe, it, expect } from 'vitest'
import { agregarAlCarrito, quitarDelCarrito, totalCarrito } from './carrito'

const PLATANO = { id: 1, nombre: 'Plátano hartón', precio: 2500, emoji: '🍌', unidad: 'kg' }
const LECHUGA = { id: 4, nombre: 'Lechuga', precio: 1500, emoji: '🥬', unidad: 'unidad' }

describe('totalCarrito', () => {
  it('suma precio por cantidad', () => {
    expect(totalCarrito([
      { precio: 2500, cant: 2 },
      { precio: 1500, cant: 1 },
    ])).toBe(6500)
  })

  it('devuelve cero con el carrito vacío', () => {
    expect(totalCarrito([])).toBe(0)
  })
})

describe('agregarAlCarrito', () => {
  it('agrega un producto nuevo sin mutar la lista original', () => {
    const original = []
    const resultado = agregarAlCarrito(original, PLATANO, 2)
    expect(original).toEqual([])
    expect(resultado).toEqual([
      { id: 1, nombre: 'Plátano hartón', precio: 2500, emoji: '🍌', cant: 2, unidad: 'kg' },
    ])
  })

  it('incrementa la cantidad si el producto ya existe', () => {
    const resultado = agregarAlCarrito([{ ...PLATANO, cant: 1 }], PLATANO, 2)
    expect(resultado).toHaveLength(1)
    expect(resultado[0].cant).toBe(3)
  })
})

describe('quitarDelCarrito', () => {
  it('elimina el elemento por su índice', () => {
    const items = [{ ...PLATANO, cant: 1 }, { ...LECHUGA, cant: 1 }]
    const resultado = quitarDelCarrito(items, 0)
    expect(resultado).toEqual([{ ...LECHUGA, cant: 1 }])
    expect(items).toHaveLength(2)
  })
})
