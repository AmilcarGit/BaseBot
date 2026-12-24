//CÓDIGO ORIGINAL DE CANALMUSIC-BOT
import fs from 'node:fs'
import { ajustes } from '../ajustes.js'

export function leerCanal() {
  try {
    return JSON.parse(fs.readFileSync(ajustes.archivoCanal, 'utf8')).id
  } catch {
    return ajustes.canalId
  }
}

export function guardarCanal(id) {
  fs.writeFileSync(ajustes.archivoCanal, JSON.stringify({ id }))
}
