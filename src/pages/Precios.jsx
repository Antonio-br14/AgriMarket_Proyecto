import { useState } from 'react'
import { KEYS, load, save, money } from '../data/storage'
import { useToast } from '../context/ToastContext'

const hoy = () => new Date().toISOString().slice(0, 10)

export default function Precios() {
  const { push } = useToast()
  const [precios, setPrecios] = useState(() => load(KEYS.precios, []))
  const [form, setForm] = useState({ producto: '', precio: '', fecha: hoy() })
  const [error, setError] = useState('')
  const [campoError, setCampoError] = useState('')

  const registrar = (e) => {
    e.preventDefault()
    if (!form.producto.trim() || !form.precio || Number(form.precio) <= 0 || !form.fecha) {
      setError('Complete el producto, un precio mayor que cero y la fecha.')
      setCampoError(!form.producto.trim() ? 'producto' : 'precio')
      return
    }
    const nuevo = {
      id: Date.now(),
      producto: form.producto.trim(),
      precio: Number(form.precio),
      fecha: form.fecha,
    }
    const siguiente = [nuevo, ...precios].sort((a, b) => b.fecha.localeCompare(a.fecha))
    setPrecios(siguiente)
    save(KEYS.precios, siguiente)
    setForm({ producto: '', precio: '', fecha: hoy() })
    setError('')
    setCampoError('')
    push('Precio de referencia registrado')
  }

  return (
    <div>
      <h1>Precios de referencia</h1>
      <p className="sub">Registre el precio de referencia por producto para orientar a los productores.</p>

      <form onSubmit={registrar} className="caja" noValidate style={{ maxWidth: 640, margin: 0 }}>
        <div className="fila">
          <div className="campo">
            <label htmlFor="precio-producto">Producto</label>
            <input
              id="precio-producto"
              value={form.producto}
              onChange={(e) => setForm({ ...form, producto: e.target.value })}
              placeholder="Ej.: Plátano hartón"
              aria-invalid={campoError === 'producto'}
              aria-describedby={error ? 'precio-error' : undefined}
            />
          </div>
          <div className="campo">
            <label htmlFor="precio-valor">Precio por unidad (COP)</label>
            <input
              id="precio-valor"
              type="number"
              min="1"
              value={form.precio}
              onChange={(e) => setForm({ ...form, precio: e.target.value })}
              placeholder="2500"
              aria-invalid={campoError === 'precio'}
              aria-describedby={error ? 'precio-error' : undefined}
            />
          </div>
          <div className="campo">
            <label htmlFor="precio-fecha">Fecha</label>
            <input
              id="precio-fecha"
              type="date"
              value={form.fecha}
              onChange={(e) => setForm({ ...form, fecha: e.target.value })}
            />
          </div>
        </div>
        {error && (
          <p className="error" id="precio-error" role="alert">
            {error}
          </p>
        )}
        <button className="btn" type="submit">
          Registrar precio
        </button>
      </form>

      <h2>Precios registrados</h2>
      {precios.length === 0 ? (
        <p style={{ color: 'var(--gris)' }}>Aún no hay precios de referencia registrados.</p>
      ) : (
        precios.map((p) => (
          <div className="lista-item" key={p.id}>
            <div className="mini" aria-hidden="true">🏷️</div>
            <div className="info">
              <b>{p.producto}</b>
              <small>Vigente desde {p.fecha}</small>
            </div>
            <div className="total" style={{ fontSize: 16 }}>
              {money(p.precio)}
            </div>
          </div>
        ))
      )}
    </div>
  )
}
