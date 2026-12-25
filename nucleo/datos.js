import fs from 'node:fs'
import { ajustes } from '../ajustes.js'

const inicial = () => ({ publico: ajustes.publico, permitidos: [], programados: [] })

export function leer() {
  try {
    return { ...inicial(), ...JSON.parse(fs.readFileSync(ajustes.archivoDatos, 'utf8')) }
  } catch (e) {
    if (e.code !== 'ENOENT') console.error('datos.json ilegible:', e.message)
    return inicial()
  }
}

export function cambiar(fn) {
  const datos = leer()
  fn(datos)
  fs.writeFileSync(ajustes.archivoDatos, JSON.stringify(datos))
}
