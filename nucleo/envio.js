//CÓDIGO ORIGINAL DE CANALMUSIC-BOT
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { ajustes } from '../ajustes.js'
import { enlaceDescarga } from './apis.js'
import { leerCanal } from './canal.js'

const ejecutar = promisify(execFile)
let cola = Promise.resolve()
let pendientes = []

async function descargar(url, destino) {
  const res = await fetch(url, { signal: AbortSignal.timeout(120000) })
  if (!res.ok) throw new Error(`La descarga respondió ${res.status}`)
  const limite = ajustes.maxMB * 1024 * 1024
  const partes = []
  let total = 0
  for await (const parte of res.body) {
    total += parte.length
    if (total > limite) throw Object.assign(new Error(`El archivo pasa de ${ajustes.maxMB} MB`), { pesado: true })
    partes.push(parte)
  }
  fs.writeFileSync(destino, Buffer.concat(partes))
}

async function publicarPortada(sock, canal, video, titulo) {
  const id = video.match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/)?.[1]
  if (!id) return
  try {
    await sock.sendMessage(canal, { image: { url: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` }, caption: `🎵 ${titulo}` })
  } catch (e) {
    // sin portada igual se publica el audio
    console.error('Portada:', e.message)
  }
}

// Devuelve los datos de la primera calidad que quepa en el límite
async function obtener(tipo, video, destino) {
  const calidades = tipo === 'video' ? ajustes.calidadesVideo : [undefined]
  for (const [i, calidad] of calidades.entries()) {
    const datos = await enlaceDescarga(tipo, video, calidad)
    try {
      await descargar(datos.url, destino)
      return datos
    } catch (e) {
      if (!e.pesado || i === calidades.length - 1) throw e
    }
  }
}

async function procesar(sock, tipo, video, responder) {
  const canal = leerCanal()
  if (!canal) return responder('Falta el canal. Usa )canal <enlace del canal>')
  const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'canalmusic-'))
  let paso = 'descargar'
  try {
    await responder(`⏳ Preparando ${tipo}...`)
    const original = path.join(carpeta, 'original')
    const datos = await obtener(tipo, video, original)
    const titulo = datos.filename.replace(/\.(mp3|mp4|m4a|webm)$/i, '')
    if (tipo === 'audio') {
      paso = 'convertir con ffmpeg'
      const voz = path.join(carpeta, 'voz.ogg')
      await ejecutar('ffmpeg', ['-y', '-i', original, '-vn', '-c:a', 'libopus', '-b:a', '64k', '-ac', '1', '-ar', '48000', voz], { timeout: 180000 })
      const { stdout } = await ejecutar('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', voz])
      paso = 'enviar al canal'
      await publicarPortada(sock, canal, video, titulo)
      await sock.sendMessage(canal, { audio: { url: voz }, mimetype: 'audio/ogg; codecs=opus', ptt: true, seconds: Math.round(Number(stdout)) })
    } else {
      paso = 'enviar al canal'
      await sock.sendMessage(canal, { video: { url: original }, mimetype: 'video/mp4', caption: titulo })
    }
    await responder(`✅ Enviado al canal: ${titulo}`)
  } catch (e) {
    await responder(`❌ Falló al ${paso}: ${e.message}`)
  } finally {
    fs.rmSync(carpeta, { recursive: true, force: true })
  }
}

export function enviarAlCanal(sock, tipo, video, responder, nombre = video) {
  const tarea = { texto: `${tipo}: ${nombre}` }
  pendientes.push(tarea)
  cola = cola.then(async () => {
    if (tarea.cancelada) return
    tarea.activa = true
    try {
      await procesar(sock, tipo, video, responder)
    } finally {
      pendientes = pendientes.filter(p => p !== tarea)
    }
  }).catch(e => console.error(e.message))
  return cola
}

export const verCola = () => pendientes.map(p => p.activa ? `${p.texto} (en curso)` : p.texto)

export function vaciarCola() {
  const espera = pendientes.filter(p => !p.activa)
  for (const p of espera) p.cancelada = true
  pendientes = pendientes.filter(p => p.activa)
  return espera.length
}
