import { createHash } from 'node:crypto'
import { ErrorDeValidacion } from './errores.js'

export const dinero = (valor) => '$' + Number(valor).toLocaleString('es-CO')

export const fechaCorta = (fecha = new Date()) =>
  new Date(fecha).toLocaleDateString('es-CO')

export function cifrarClave(clave) {
  return createHash('sha256').update(String(clave)).digest('hex')
}

export function validarTexto(valor, campo, { min = 1, max = 120 } = {}) {
  const texto = String(valor ?? '').trim()
  if (texto.length < min) {
    throw new ErrorDeValidacion(`El campo ${campo} es obligatorio.`)
  }
  if (texto.length > max) {
    throw new ErrorDeValidacion(
      `El campo ${campo} no puede superar ${max} caracteres.`,
    )
  }
  return texto
}

export function validarEmail(valor) {
  const email = String(valor ?? '').trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ErrorDeValidacion('Escriba un correo electrónico válido.')
  }
  return email
}

export function validarEnteroNoNegativo(valor, campo) {
  const numero = Number(valor)
  if (!Number.isInteger(numero) || numero < 0) {
    throw new ErrorDeValidacion(
      `El campo ${campo} debe ser un número entero mayor o igual a cero.`,
    )
  }
  return numero
}

export function validarEnteroPositivo(valor, campo) {
  const numero = Number(valor)
  if (!Number.isInteger(numero) || numero <= 0) {
    throw new ErrorDeValidacion(
      `El campo ${campo} debe ser un número entero mayor que cero.`,
    )
  }
  return numero
}
