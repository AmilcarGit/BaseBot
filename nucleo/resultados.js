//CÓDIGO ORIGINAL DE CANALMUSIC-BOT
let lista = []

export const guardar = nuevos => { lista = nuevos }

export function resolver(valor = '') {
  if (/^https?:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//i.test(valor)) return valor
  return lista[Number(valor) - 1]?.url
}
