import { useState } from 'react'
import { useStore } from '../context/StoreContext'
import ProductCard from '../components/ProductCard'
import { CATEGORIAS } from '../data/seed'

export default function Catalogo() {
  const { productos } = useStore()
  const [cat, setCat] = useState('Todos')
  const [q, setQ] = useState('')
  const [orden, setOrden] = useState('relevancia')

  let ps = productos
  if (cat !== 'Todos') ps = ps.filter((p) => p.categoria === cat)
  if (q) ps = ps.filter((p) => (p.nombre + ' ' + p.productor).toLowerCase().includes(q.toLowerCase()))
  if (orden === 'precio-asc') ps = [...ps].sort((a, b) => a.precio - b.precio)
  if (orden === 'precio-desc') ps = [...ps].sort((a, b) => b.precio - a.precio)
  if (orden === 'nombre') ps = [...ps].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))

  return (
    <div>
      <h1>Catálogo</h1>
      <p className="sub">Explore los productos disponibles por categoría.</p>
      <div className="barra-buscar">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar producto o productor..." />
        <select className="orden" value={orden} onChange={(e) => setOrden(e.target.value)} aria-label="Ordenar productos">
          <option value="relevancia">Relevancia</option>
          <option value="precio-asc">Menor precio</option>
          <option value="precio-desc">Mayor precio</option>
          <option value="nombre">Nombre A-Z</option>
        </select>
        <button className="btn">Buscar</button>
      </div>
      <div className="cat">
        {['Todos', ...CATEGORIAS].map((c) => (
          <button key={c} className={cat === c ? 'activo' : ''} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>
      {ps.length > 0
        ? <div className="grid">{ps.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        : <p style={{ color: 'var(--gris)' }}>No se encontraron productos.</p>}
    </div>
  )
}
