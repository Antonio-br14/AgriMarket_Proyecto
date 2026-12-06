import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from './App'
import { StoreProvider } from './context/StoreContext'
import { ToastProvider } from './context/ToastContext'
import { KEYS } from './data/storage'

const PRODUCTOR = {
  id: 2,
  nombre: 'José Ramón',
  rol: 'productor',
  finca: 'Finca El Naranjal',
  vereda: 'El Naranjal',
}

const CONSUMIDOR = {
  id: 1,
  nombre: 'María Fernanda',
  rol: 'consumidor',
}

const CARRITO = [
  { id: 1, nombre: 'Plátano hartón', precio: 2500, cant: 2, unidad: 'kg', emoji: '🍌' },
]

const SOLICITUD = [
  {
    id: 1234,
    items: CARRITO,
    total: 5000,
    estado: 'Pendiente',
    consumidor: 'María Fernanda',
    fecha: '1/1/2026',
  },
]

function renderAt(path = '/', options = {}) {
  const { user = null, storage = {} } = options
  localStorage.clear()
  if (user) localStorage.setItem(KEYS.sesion, JSON.stringify(user))
  Object.entries(storage).forEach(([key, value]) => {
    localStorage.setItem(key, JSON.stringify(value))
  })

  return render(
    <MemoryRouter initialEntries={[path]}>
      <StoreProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </StoreProvider>
    </MemoryRouter>,
  )
}

afterEach(() => {
  cleanup()
  localStorage.clear()
})

describe('rutas principales', () => {
  it.each([
    ['/', /Productos frescos/i],
    ['/login', /Ingresar/i],
    ['/registro', /Crear cuenta/i],
    ['/catalogo', /Cat.logo/i],
    ['/producto/1', /Pl.tano hart.n/i],
    ['/solicitud', /Mi solicitud de compra/i],
    ['/exito', /Solicitud enviada/i],
    ['/historial', /Mis pedidos/i],
    ['/precios', /Precios de referencia/i],
    ['/favoritos', /Mis favoritos/i],
  ])('renderiza %s', (path, heading) => {
    renderAt(path)
    expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument()
  })

  it('renderiza el panel y publicar con sesión de productor', () => {
    renderAt('/panel', { user: PRODUCTOR })
    expect(screen.getByRole('heading', { name: /Mi panel/i })).toBeInTheDocument()
    cleanup()

    renderAt('/publicar', { user: PRODUCTOR })
    expect(screen.getByRole('heading', { name: /Publicar producto/i })).toBeInTheDocument()
  })

  it('muestra producto no encontrado en detalle y edición', () => {
    renderAt('/producto/9999')
    expect(screen.getByText(/Producto no encontrado/i)).toBeInTheDocument()
    cleanup()

    renderAt('/editar/9999', { user: PRODUCTOR })
    expect(screen.getByText(/Producto no encontrado/i)).toBeInTheDocument()
  })

  it('usa Inicio como ruta comodín', () => {
    renderAt('/ruta-que-no-existe')
    expect(screen.getByRole('heading', { name: /Productos frescos/i })).toBeInTheDocument()
  })
})

describe('catálogo', () => {
  it('filtra por búsqueda, categoría y orden', () => {
    renderAt('/catalogo')

    fireEvent.change(screen.getByPlaceholderText(/Buscar producto/i), {
      target: { value: 'yuca' },
    })
    expect(screen.getByText(/Yuca/i)).toBeInTheDocument()
    expect(screen.queryByText(/Lechuga/i)).not.toBeInTheDocument()

    fireEvent.change(screen.getByPlaceholderText(/Buscar producto/i), {
      target: { value: 'zzzz' },
    })
    expect(screen.getByText(/No se encontraron productos/i)).toBeInTheDocument()

    fireEvent.change(screen.getByPlaceholderText(/Buscar producto/i), {
      target: { value: '' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Frutas' }))
    expect(screen.getByText(/Pl.tano hart.n/i)).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText(/Ordenar productos/i), {
      target: { value: 'precio-asc' },
    })
    expect(screen.getByText(/Pl.tano hart.n/i)).toBeInTheDocument()
  })

  it('agrega y quita favoritos', async () => {
    renderAt('/catalogo')
    const fav = screen.getAllByRole('button', { name: /Agregar a favoritos/i })[0]
    fireEvent.click(fav)
    expect(screen.getAllByRole('button', { name: /Quitar de favoritos/i }).length).toBeGreaterThan(0)

    fireEvent.click(screen.getByRole('link', { name: /Favoritos/i }))
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Mis favoritos/i })).toBeInTheDocument()
    })
    expect(screen.getByText(/Pl.tano hart.n/i)).toBeInTheDocument()
  })
})

describe('login y registro', () => {
  it('entra como productor desde el acceso rápido', async () => {
    renderAt('/login')
    fireEvent.click(screen.getByRole('button', { name: /Como productor/i }))
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Mi panel/i })).toBeInTheDocument()
    })
  })

  it('valida y envía el registro de productor', async () => {
    renderAt('/registro')
    fireEvent.click(screen.getByRole('button', { name: /Registrarme/i }))
    expect(screen.getByRole('alert')).toHaveTextContent(/nombre completo/i)

    fireEvent.change(screen.getByLabelText(/Nombre completo/i), {
      target: { value: 'Cristian Pérez' },
    })
    fireEvent.change(screen.getByLabelText(/Correo/i), {
      target: { value: 'cristian@ejemplo.com' },
    })
    fireEvent.change(screen.getByLabelText(/Rol/i), {
      target: { value: 'productor' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Registrarme/i }))

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Mi panel/i })).toBeInTheDocument()
    })
  })

  it('cierra sesión desde el header', async () => {
    renderAt('/', { user: CONSUMIDOR })
    fireEvent.click(screen.getByRole('button', { name: /Salir/i }))
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Ingresar/i })).toBeInTheDocument()
    })
  })
})

describe('flujo de compra', () => {
  it('agrega un producto a la solicitud desde el detalle', async () => {
    renderAt('/producto/1')
    fireEvent.click(screen.getByRole('button', { name: /Agregar a la solicitud/i }))
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Mi solicitud de compra/i })).toBeInTheDocument()
    })
    expect(screen.getByText(/Pl.tano hart.n/i)).toBeInTheDocument()
  })

  it('valida y confirma una solicitud', async () => {
    renderAt('/solicitud', { storage: { [KEYS.carrito]: CARRITO } })
    fireEvent.click(screen.getByRole('button', { name: /Confirmar solicitud/i }))
    expect(screen.getByRole('alert')).toHaveTextContent(/completa nombre/i)

    fireEvent.change(screen.getByLabelText(/Nombre/i), { target: { value: 'María Fernanda' } })
    fireEvent.change(screen.getByLabelText(/Dirección/i), { target: { value: 'Calle 1' } })
    fireEvent.change(screen.getByLabelText(/Tel.fono/i), { target: { value: '3001234567' } })
    fireEvent.click(screen.getByRole('button', { name: /Confirmar solicitud/i }))

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Solicitud enviada/i })).toBeInTheDocument()
    })
  })

  it('muestra el historial del consumidor', () => {
    renderAt('/historial', {
      user: CONSUMIDOR,
      storage: { [KEYS.solicitudes]: SOLICITUD },
    })
    expect(screen.getByText(/#1234/)).toBeInTheDocument()
  })
})

describe('panel y publicación', () => {
  it('acepta una solicitud y guarda el perfil', async () => {
    renderAt('/panel', {
      user: PRODUCTOR,
      storage: { [KEYS.solicitudes]: SOLICITUD },
    })
    fireEvent.click(screen.getByRole('button', { name: /Aceptar/i }))
    expect(
      await screen.findByText('Aceptada', { selector: 'span.etiqueta' }),
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Guardar perfil/i }))
    expect(screen.getByRole('status')).toHaveTextContent(/Perfil actualizado/i)
  })

  it('valida y publica un producto', async () => {
    renderAt('/publicar', { user: PRODUCTOR })
    fireEvent.click(screen.getByRole('button', { name: /^Publicar$/i }))
    expect(screen.getByRole('alert')).toHaveTextContent(/nombre del producto/i)

    fireEvent.change(screen.getByLabelText(/Nombre del producto/i), {
      target: { value: 'Tomate chonto' },
    })
    fireEvent.click(screen.getByRole('button', { name: /^Publicar$/i }))

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Mi panel/i })).toBeInTheDocument()
    })
    expect(screen.getByText(/Tomate chonto/i)).toBeInTheDocument()
  })

  it('registra un precio de referencia', () => {
    renderAt('/precios')
    fireEvent.click(screen.getByRole('button', { name: /Registrar precio/i }))
    expect(screen.getByRole('alert')).toHaveTextContent(/complete el producto/i)

    fireEvent.change(screen.getByLabelText(/Producto/i), { target: { value: 'Plátano' } })
    fireEvent.change(screen.getByLabelText(/Precio por unidad/i), { target: { value: '2500' } })
    fireEvent.click(screen.getByRole('button', { name: /Registrar precio/i }))
    expect(screen.getByText('Plátano')).toBeInTheDocument()
  })
})
