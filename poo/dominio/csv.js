export function escaparCsv(valor) {
  const texto = String(valor ?? '')
  if (/[",\r\n;]/.test(texto)) {
    return '"' + texto.replace(/"/g, '""') + '"'
  }
  return texto
}

export function solicitudesACsv(solicitudes) {
  const encabezados = [
    'ID',
    'Fecha',
    'Consumidor',
    'Estado',
    'Productos',
    'Total',
    'Direccion',
    'Telefono',
  ]
  const filas = solicitudes.map((solicitud) => [
    solicitud.id,
    solicitud.fecha,
    solicitud.consumidor,
    solicitud.estado,
    solicitud.resumen,
    solicitud.total,
    solicitud.direccion,
    solicitud.telefono,
  ])
  return [encabezados, ...filas]
    .map((fila) => fila.map(escaparCsv).join(','))
    .join('\r\n')
}
