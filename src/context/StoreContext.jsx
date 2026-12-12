import { createContext, useContext } from 'react'
import { KEYS } from '../data/storage'
import { seedData } from '../data/seed'
import { usePersistentState } from '../hooks/usePersistentState'
import { agregarAlCarrito, quitarDelCarrito, totalCarrito } from '../domain/carrito'
import { crearSolicitud, responderSolicitud as responderEnLista } from '../domain/solicitudes'
import {
  actualizarProducto as actualizarEnLista,
  crearProducto,
  eliminarProducto as eliminarDeLista,
} from '../domain/productos'
import {
  CONSUMIDOR_DEMO,
  PRODUCTOR_DEMO,
  carritoDemo,
  demoActiva,
  solicitudesDemo,
} from '../data/demo'

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  seedData()

  const [user, setUser] = usePersistentState(KEYS.sesion, null)
  const [productos, setProductos] = usePersistentState(KEYS.productos, [])
  const [solicitudes, setSolicitudes] = usePersistentState(KEYS.solicitudes, () =>
    demoActiva('demo=panel') ? solicitudesDemo() : [],
  )
  const [cart, setCart] = usePersistentState(KEYS.carrito, () =>
    demoActiva('demo=carrito') ? carritoDemo() : [],
  )
  const [favoritos, setFavoritos] = usePersistentState(KEYS.favoritos, [])

  const login = (u) => setUser(u)

  const entrarComo = (rol) => setUser(rol === 'productor' ? PRODUCTOR_DEMO : CONSUMIDOR_DEMO)

  const logout = () => {
    setUser(null)
    localStorage.removeItem(KEYS.sesion)
  }

  const registrar = (datos) => setUser({ id: Date.now(), ...datos })

  const addToCart = (p, cant) => setCart((prev) => agregarAlCarrito(prev, p, cant))

  const removeFromCart = (ix) => setCart((prev) => quitarDelCarrito(prev, ix))

  const toggleFavorito = (id) =>
    setFavoritos((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))

  const confirmar = (consumidor) => {
    if (!cart.length) return 0
    const total = totalCarrito(cart)
    setSolicitudes((prev) => [
      ...prev,
      crearSolicitud({ items: cart, consumidor: consumidor || user?.nombre || 'Invitado' }),
    ])
    setCart([])
    return total
  }

  const publicar = (datos) =>
    setProductos((prev) => [crearProducto(datos, PRODUCTOR_DEMO), ...prev])

  const actualizarProducto = (id, datos) =>
    setProductos((prev) => actualizarEnLista(prev, id, datos))

  const eliminarProducto = (id) => setProductos((prev) => eliminarDeLista(prev, id))

  const responderSolicitud = (id, estado) =>
    setSolicitudes((prev) => responderEnLista(prev, id, estado))

  const actualizarPerfil = (datos) => setUser((prev) => ({ ...prev, ...datos }))

  const value = {
    user,
    productos,
    solicitudes,
    cart,
    favoritos,
    login,
    entrarComo,
    logout,
    registrar,
    addToCart,
    removeFromCart,
    confirmar,
    publicar,
    actualizarProducto,
    eliminarProducto,
    responderSolicitud,
    actualizarPerfil,
    toggleFavorito,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  return useContext(StoreContext)
}
