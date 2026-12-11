import { describe, it, expect, beforeEach } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import { usePersistentState } from './usePersistentState'

function Demo({ clave }) {
  const [valor, setValor] = usePersistentState(clave, 'inicial')
  return <button onClick={() => setValor('cambiado')}>{valor}</button>
}

describe('usePersistentState', () => {
  beforeEach(() => localStorage.clear())

  it('usa el valor inicial y lo persiste al cambiar', () => {
    render(<Demo clave="prueba_hook" />)
    expect(screen.getByRole('button')).toHaveTextContent('inicial')

    act(() => {
      screen.getByRole('button').click()
    })

    expect(screen.getByRole('button')).toHaveTextContent('cambiado')
    expect(JSON.parse(localStorage.getItem('prueba_hook'))).toBe('cambiado')
  })

  it('recupera un valor previamente guardado', () => {
    localStorage.setItem('prueba_hook', JSON.stringify('guardado'))
    render(<Demo clave="prueba_hook" />)
    expect(screen.getByRole('button')).toHaveTextContent('guardado')
  })
})
