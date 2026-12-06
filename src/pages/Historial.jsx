import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { money } from '../data/storage'

export default function Historial() {
  const { user, solicitudes } = useStore()
  const mias = solicitudes.filter((s) => s.consumidor === user?.nombre)

  return (
    <div>
      <h1>Mis pedidos</h1>
      <p className="sub">Consulte la fecha, el valor y el estado de cada solicitud enviada.</p>

      {!user ? (
        <p style={{ color: 'var(--gris)' }}>
          <Link className="link" to="/login">
            Inicie sesión
          </Link>{' '}
          para consultar su historial de solicitudes.
        </p>
      ) : mias.length === 0 ? (
        <p style={{ color: 'var(--gris)' }}>Todavía no tiene solicitudes registradas.</p>
      ) : (
        mias.map((s) => (
          <div className="lista-item" key={s.id}>
            <div className="mini" aria-hidden="true">🧾</div>
            <div className="info">
              <b>Solicitud #{String(s.id).slice(-4)}</b>
              <small>
                {s.fecha} · {s.items.length} producto(s)
              </small>
            </div>
            <div className="total" style={{ fontSize: 16 }}>
              {money(s.total)}
            </div>
            <span className={`etiqueta ${s.estado === 'Pendiente' ? 'pend' : ''}`}>{s.estado}</span>
          </div>
        ))
      )}
    </div>
  )
}
