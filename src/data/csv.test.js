import { describe, it, expect } from 'vitest'
import { escaparCsv, solicitudesACsv } from './csv'

describe('escaparCsv', () => {
  it('deja intactos los textos simples', () => {
    expect(escaparCsv('Plátano hartón')).toBe('Plátano hartón')
  })

  it('escapa comas y comillas', () => {
    expect(escaparCsv('Yuca, "fresca"')).toBe('"Yuca, ""fresca"""')
  })

  it('convierte valores nulos en texto vacío', () => {
    expect(escaparCsv(null)).toBe('')
  })
})

describe('solicitudesACsv', () => {
  it('genera encabezados y una fila por solicitud', () => {
    const csv = solicitudesACsv([
      {
        id: 1,
        fecha: '29/11/2026',
        consumidor: 'María Fernanda',
        estado: 'Pendiente',
        total: 6500,
        items: [{ nombre: 'Lechuga', cant: 1, unidad: 'unidad' }],
      },
    ])
    const lineas = csv.split('\r\n')
    expect(lineas[0]).toBe('ID,Fecha,Consumidor,Estado,Productos,Total')
    expect(lineas[1]).toBe('1,29/11/2026,María Fernanda,Pendiente,1 unidad Lechuga,6500')
  })
})
