import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import TitleManager, { tituloPara } from './TitleManager'

describe('tituloPara', () => {
  it('devuelve el titulo de las rutas conocidas', () => {
    expect(tituloPara('/catalogo')).toBe('Catálogo | AgriMarket')
    expect(tituloPara('/login')).toBe('Ingresar | AgriMarket')
  })

  it('resuelve las rutas con parametros', () => {
    expect(tituloPara('/producto/3')).toBe('Detalle del producto | AgriMarket')
    expect(tituloPara('/editar/3')).toBe('Editar producto | AgriMarket')
  })

  it('devuelve el titulo general para rutas desconocidas', () => {
    expect(tituloPara('/ruta-inexistente')).toBe('AgriMarket')
  })
})

describe('TitleManager', () => {
  it('actualiza el titulo del documento segun la ruta', () => {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <TitleManager />
      </MemoryRouter>,
    )
    expect(document.title).toBe('Ingresar | AgriMarket')
  })
})
