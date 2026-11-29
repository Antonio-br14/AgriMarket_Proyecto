import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import ProductCard from '../components/ProductCard'

export default function Favoritos() {
  const { productos, favoritos } = useStore()
  const lista = productos.filter((p) => favoritos.includes(p.id))

  return (
    <div>
      <h1>Mis favoritos</h1>
      <p className="sub">Productos que guardó para consultarlos más adelante.</p>

      {lista.length === 0 ? (
        <p style={{ color: 'var(--gris)' }}>
          Aún no tiene favoritos. Explore el{' '}
          <Link className="link" to="/catalogo">
            catálogo
          </Link>{' '}
          y marque los productos que le interesen.
        </p>
      ) : (
        <div className="grid">
          {lista.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      )}
    </div>
  )
}
