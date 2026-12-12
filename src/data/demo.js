export const PRODUCTOR_DEMO = {
  id: 2,
  nombre: 'José Ramón',
  rol: 'productor',
  vereda: 'El Naranjal',
  finca: 'Finca El Naranjal',
}

export const CONSUMIDOR_DEMO = {
  id: 1,
  nombre: 'María Fernanda',
  rol: 'consumidor',
}

export function demoActiva(clave) {
  return typeof window !== 'undefined' && window.location.hash.includes(clave)
}

export function solicitudesDemo() {
  return [
    {
      id: 900001,
      items: [
        { id: 1, nombre: 'Plátano hartón', precio: 2500, cant: 2, unidad: 'kg', emoji: '🍌' },
        { id: 4, nombre: 'Lechuga', precio: 1500, cant: 1, unidad: 'unidad', emoji: '🥬' },
      ],
      total: 6500,
      estado: 'Pendiente',
      consumidor: CONSUMIDOR_DEMO.nombre,
      fecha: new Date().toLocaleDateString('es-CO'),
    },
  ]
}

export function carritoDemo() {
  return [
    { id: 1, nombre: 'Plátano hartón', precio: 2500, emoji: '🍌', cant: 2, unidad: 'kg' },
    { id: 4, nombre: 'Lechuga', precio: 1500, emoji: '🥬', cant: 1, unidad: 'unidad' },
  ]
}
