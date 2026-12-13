import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'

export class Repositorio {
  async cargar() {
    throw new Error('El método cargar() debe implementarse.')
  }

  async guardar(_estado) {
    throw new Error('El método guardar() debe implementarse.')
  }
}

export class RepositorioMemoria extends Repositorio {
  #estado

  constructor(estado = null) {
    super()
    this.#estado = estado
  }

  async cargar() {
    return this.#estado ? structuredClone(this.#estado) : null
  }

  async guardar(estado) {
    this.#estado = structuredClone(estado)
  }
}

export class RepositorioArchivo extends Repositorio {
  #ruta

  constructor(ruta) {
    super()
    if (!ruta) throw new Error('El repositorio de archivo requiere una ruta.')
    this.#ruta = ruta
  }

  get ruta() {
    return this.#ruta
  }

  async cargar() {
    try {
      const contenido = await readFile(this.#ruta, 'utf8')
      return JSON.parse(contenido)
    } catch (error) {
      if (error.code === 'ENOENT') return null
      throw error
    }
  }

  async guardar(estado) {
    await mkdir(dirname(this.#ruta), { recursive: true })
    await writeFile(this.#ruta, JSON.stringify(estado, null, 2), 'utf8')
  }
}
