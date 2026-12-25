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

async function descargar(url, destino) {
  const res = await fetch(url, { signal: AbortSignal.timeout(120000) })
  if (!res.ok) throw new Error(`La descarga respondió ${res.status}`)
  const limite = ajustes.maxMB * 1024 * 1024
  const partes = []
  let total = 0
  for await (const parte of res.body) {
    total += parte.length
    if (total > limite) throw new Error(`El archivo pasa de ${ajustes.maxMB} MB`)
    partes.push(parte)
  }
  fs.writeFileSync(destino, Buffer.concat(partes))
}

async function procesar(sock, tipo, video, responder) {
  const canal = leerCanal()
  if (!canal) return responder('Falta el canal. Usa .canal <enlace del canal>')
  const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'canalmusic-'))
  let paso = 'pedir el enlace'
  try {
    await responder(`⏳ Preparando ${tipo}...`)
    const datos = await enlaceDescarga(tipo, video)
    const titulo = datos.filename.replace(/\.(mp3|mp4|m4a|webm)$/i, '')
    paso = 'descargar'
    const original = path.join(carpeta, 'original')
    await descargar(datos.url, original)
    if (tipo === 'audio') {
      paso = 'convertir con ffmpeg'
      const voz = path.join(carpeta, 'voz.ogg')
      await ejecutar('ffmpeg', ['-y', '-i', original, '-vn', '-c:a', 'libopus', '-b:a', '64k', '-ac', '1', '-ar', '48000', voz], { timeout: 180000 })
      const { stdout } = await ejecutar('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', voz])
      paso = 'enviar al canal'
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

export function enviarAlCanal(sock, tipo, video, responder) {
  cola = cola.then(() => procesar(sock, tipo, video, responder)).catch(e => console.error(e.message))
  return cola
}
