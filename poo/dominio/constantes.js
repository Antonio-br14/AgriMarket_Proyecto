export const ROL = Object.freeze({
  CONSUMIDOR: 'consumidor',
  PRODUCTOR: 'productor',
})

export const ESTADO = Object.freeze({
  PENDIENTE: 'Pendiente',
  ACEPTADA: 'Aceptada',
  RECHAZADA: 'Rechazada',
})

export const CATEGORIAS = Object.freeze([
  'Frutas',
  'Hortalizas',
  'Tubérculos',
  'Cereales',
  'Otros',
])

export const UNIDADES = Object.freeze(['kg', 'unidad', 'bulto', 'docena'])

export const ENTREGAS = Object.freeze([
  'Domicilio',
  'Recoger en finca',
  'Punto de encuentro',
])

export const ORDENES = Object.freeze({
  RELEVANCIA: 'relevancia',
  PRECIO_ASC: 'precio-asc',
  PRECIO_DESC: 'precio-desc',
  NOMBRE: 'nombre',
})
