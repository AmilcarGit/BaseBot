//CÓDIGO ORIGINAL DE CANALMUSIC-BOT
import { ajustes } from '../ajustes.js'

async function pedirJson(url, headers = {}, espera = 20000) {
  for (let intento = 1; ; intento++) {
    try {
      const res = await fetch(url, { headers, signal: AbortSignal.timeout(espera) })
      if (!res.ok) throw Object.assign(new Error(`La API respondió ${res.status}`), { http: true })
      return await res.json()
    } catch (e) {
      if (e.http || intento >= 2) throw e
    }
  }
}

export async function buscar(texto) {
  let ultimo
  for (const parametro of ['q', 'query', 'text']) {
    const url = new URL(ajustes.dixBuscar)
    url.searchParams.set(parametro, texto)
    try {
      const json = await pedirJson(url, { 'x-api-key': ajustes.dixKey })
      const lista = json?.data?.results
      if (lista?.length) return lista
    } catch (e) {
      ultimo = e
    }
  }
  if (ultimo) throw ultimo
  return []
}

export async function enlaceDescarga(tipo, video, calidadVideo) {
  const ruta = tipo === 'video' ? 'youtube-video' : 'youtube-audio'
  const calidad = tipo === 'video' ? calidadVideo : ajustes.calidadAudio
  const url = `${ajustes.zorvyn}/${ruta}?url=${encodeURIComponent(video)}&quality=${calidad}`
  const json = await pedirJson(url, {}, 60000)
  if (!json?.status || !json?.data?.url) throw new Error('Zorvyn no devolvió enlace de descarga')
  return json.data
}
