import { createContext, useContext } from 'react'
import { KEYS } from '../data/storage'
import { seedData } from '../data/seed'
import { usePersistentState } from '../hooks/usePersistentState'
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

  const addToCart = (p, cant) => setCart((prev) => {
    const ex = prev.find((i) => i.id === p.id)
    if (ex) return prev.map((i) => i.id === p.id ? { ...i, cant: i.cant + cant } : i)
    return [...prev, { id: p.id, nombre: p.nombre, precio: p.precio, emoji: p.emoji, cant, unidad: p.unidad }]
  })

  const removeFromCart = (ix) => setCart((prev) => prev.filter((_, i) => i !== ix))

  const toggleFavorito = (id) =>
    setFavoritos((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))

  const confirmar = (consumidor) => {
    if (!cart.length) return 0
    const total = cart.reduce((s, i) => s + i.precio * i.cant, 0)
    setSolicitudes((prev) => [
      ...prev,
      { id: Date.now(), items: cart.slice(), total, estado: 'Pendiente', consumidor: consumidor || user?.nombre || 'Invitado', fecha: new Date().toLocaleDateString('es-CO') },
    ])
    setCart([])
    return total
  }

  const publicar = (datos) => {
    setProductos((prev) => [
      { id: Date.now(), ...datos, productor: 'José Ramón', vereda: 'El Naranjal' },
      ...prev,
    ])
  }

  const actualizarProducto = (id, datos) =>
    setProductos((prev) => prev.map((p) => (p.id === id ? { ...p, ...datos } : p)))

  const eliminarProducto = (id) => setProductos((prev) => prev.filter((p) => p.id !== id))

  const responderSolicitud = (id, estado) =>
    setSolicitudes((prev) => prev.map((s) => (s.id === id ? { ...s, estado } : s)))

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
