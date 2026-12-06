import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { money } from '../data/storage'

export default function ProductCard({ p }) {
  const { favoritos, toggleFavorito } = useStore()
  const fav = favoritos.includes(p.id)

  return (
    <div className="card">
      <div className="foto">
        <span aria-hidden="true">{p.emoji}</span>
        <button
          className={`fav ${fav ? 'activo' : ''}`}
          onClick={() => toggleFavorito(p.id)}
          aria-label={fav ? 'Quitar de favoritos' : 'Agregar a favoritos'}
          aria-pressed={fav}
        >
          <Heart size={18} fill={fav ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="cuerpo">
        <div className="nombre">{p.nombre}</div>
        <div className="precio">{money(p.precio)} / {p.unidad}</div>
        <div className="prod">{p.productor} · {p.vereda}</div>
        <Link
          className="btn"
          style={{ marginTop: 8 }}
          to={`/producto/${p.id}`}
          aria-label={'Ver producto: ' + p.nombre}
        >
          Ver producto
        </Link>
      </div>
    </div>
  )
}
