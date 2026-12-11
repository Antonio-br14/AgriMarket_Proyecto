import { describe, it, expect } from 'vitest'
import { crearSolicitud, responderSolicitud } from './solicitudes'

const ITEMS = [
  { id: 1, nombre: 'Plátano hartón', precio: 2500, cant: 2, unidad: 'kg' },
  { id: 4, nombre: 'Lechuga', precio: 1500, cant: 1, unidad: 'unidad' },
]

describe('crearSolicitud', () => {
  it('calcula el total y deja la solicitud pendiente', () => {
    const solicitud = crearSolicitud({ items: ITEMS, consumidor: 'María', id: 10, fecha: '1/1/2026' })
    expect(solicitud).toMatchObject({
      id: 10,
      consumidor: 'María',
      fecha: '1/1/2026',
      total: 6500,
      estado: 'Pendiente',
    })
  })

  it('copia los productos para no compartir la referencia del carrito', () => {
    const solicitud = crearSolicitud({ items: ITEMS, consumidor: 'María', id: 11 })
    expect(solicitud.items).toEqual(ITEMS)
    expect(solicitud.items).not.toBe(ITEMS)
  })
})

describe('responderSolicitud', () => {
  it('actualiza solo la solicitud indicada sin mutar la lista', () => {
    const solicitudes = [
      { id: 1, estado: 'Pendiente' },
      { id: 2, estado: 'Pendiente' },
    ]
    const resultado = responderSolicitud(solicitudes, 2, 'Aceptada')
    expect(resultado[0].estado).toBe('Pendiente')
    expect(resultado[1].estado).toBe('Aceptada')
    expect(solicitudes[1].estado).toBe('Pendiente')
  })
})
