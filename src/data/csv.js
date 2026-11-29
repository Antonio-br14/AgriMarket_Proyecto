export function escaparCsv(valor) {
  const texto = String(valor ?? '')
  if (/[",\r\n;]/.test(texto)) {
    return '"' + texto.replace(/"/g, '""') + '"'
  }
  return texto
}

export function solicitudesACsv(solicitudes) {
  const encabezados = ['ID', 'Fecha', 'Consumidor', 'Estado', 'Productos', 'Total']
  const filas = solicitudes.map((s) => [
    s.id,
    s.fecha,
    s.consumidor,
    s.estado,
    s.items.map((i) => `${i.cant} ${i.unidad} ${i.nombre}`).join(' | '),
    s.total,
  ])
  return [encabezados, ...filas].map((fila) => fila.map(escaparCsv).join(',')).join('\r\n')
}
