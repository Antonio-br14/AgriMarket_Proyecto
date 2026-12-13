import { ORDENES } from './constantes.js'
import { NoEncontrado } from './errores.js'
import { Producto } from './producto.js'

export class Catalogo {
  #productos

  constructor(productos = []) {
    this.#productos = productos.map((producto) =>
      producto instanceof Producto ? producto : Producto.desdeJSON(producto),
    )
  }

  get productos() {
    return [...this.#productos]
  }

  get disponibles() {
    return this.#productos.filter((producto) => producto.disponible)
  }

  get categorias() {
    return [...new Set(this.#productos.map((producto) => producto.categoria))]
  }

  agregar(producto) {
    this.#productos.unshift(producto)
    return producto
  }

  buscarPorId(id) {
    const producto = this.#productos.find(
      (item) => String(item.id) === String(id),
    )
    if (!producto) throw new NoEncontrado(`Producto ${id} no encontrado.`)
    return producto
  }

  eliminar(id) {
    const producto = this.buscarPorId(id)
    this.#productos = this.#productos.filter((item) => item !== producto)
    return producto
  }

  deProductor(productorId) {
    return this.#productos.filter(
      (producto) => producto.productorId === Number(productorId),
    )
  }

  listar({
    categoria = 'Todos',
    texto = '',
    orden = ORDENES.RELEVANCIA,
  } = {}) {
    let resultados = this.disponibles
    if (categoria !== 'Todos') {
      resultados = resultados.filter(
        (producto) => producto.categoria === categoria,
      )
    }
    if (texto) {
      const buscado = String(texto).toLowerCase()
      resultados = resultados.filter((producto) =>
        `${producto.nombre} ${producto.productor}`
          .toLowerCase()
          .includes(buscado),
      )
    }
    if (orden === ORDENES.PRECIO_ASC) {
      resultados = [...resultados].sort((a, b) => a.precio - b.precio)
    }
    if (orden === ORDENES.PRECIO_DESC) {
      resultados = [...resultados].sort((a, b) => b.precio - a.precio)
    }
    if (orden === ORDENES.NOMBRE) {
      resultados = [...resultados].sort((a, b) =>
        a.nombre.localeCompare(b.nombre, 'es'),
      )
    }
    return resultados
  }

  toJSON() {
    return this.#productos.map((producto) => producto.toJSON())
  }

  static desdeJSON(lista) {
    return new Catalogo(lista)
  }
}
