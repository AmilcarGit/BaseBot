//CÓDIGO ORIGINAL DE CANALMUSIC-BOT
import fs from 'node:fs'
import { ajustes } from '../ajustes.js'
import { leer } from './datos.js'

const comandos = new Map()
const vistos = new Set()

export async function cargarHabilidades() {
  const carpeta = new URL('../habilidades/', import.meta.url)
  for (const archivo of fs.readdirSync(carpeta).filter(a => a.endsWith('.js'))) {
    const { default: c } = await import(new URL(archivo, carpeta))
    for (const n of [c.nombre, ...c.alias]) comandos.set(n, c)
  }
}

const idsDe = key => [key.remoteJid, key.remoteJidAlt, key.senderPn]
  .filter(j => /@(s\.whatsapp\.net|lid)$/.test(j || ''))
  .map(j => j.split(/[:@]/)[0])

function extraerTexto(mensaje) {
  const msg = mensaje?.ephemeralMessage?.message || mensaje?.viewOnceMessage?.message || mensaje
  const json = msg?.interactiveResponseMessage?.nativeFlowResponseMessage?.paramsJson
  if (json) {
    try { return JSON.parse(json).id || '' } catch { return '' }
  }
  return msg?.listResponseMessage?.singleSelectReply?.selectedRowId
    || msg?.buttonsResponseMessage?.selectedButtonId
    || msg?.extendedTextMessage?.text
    || msg?.conversation
    || msg?.imageMessage?.caption
    || ''
}

export async function procesarMensaje(sock, m) {
  const { key } = m
  const chat = key.remoteJid || ''
  if (chat.endsWith('@g.us') || chat.endsWith('@newsletter') || chat === 'status@broadcast') return
  const ids = idsDe(key)
  // fromMe: escrito desde el propio número del bot
  const dueno = key.fromMe || ids.some(id => ajustes.duenos.includes(id))
  if (vistos.has(key.id)) return
  vistos.add(key.id)
  if (vistos.size > 500) vistos.delete(vistos.values().next().value)
  const texto = extraerTexto(m.message).trim()
  const prefijo = ajustes.prefijos.find(p => texto.startsWith(p))
  if (!prefijo) return
  const cuerpo = texto.slice(prefijo.length).trim()
  const [nombre, ...args] = cuerpo.split(/\s+/)
  const orden = nombre.toLowerCase()
  const comando = comandos.get(orden)
  if (!comando) return
  const { publico, permitidos } = leer()
  // )id queda abierto para que alguien pueda pedir acceso
  if (!(dueno || publico || orden === 'id' || ids.some(id => permitidos.includes(id)))) return
  const responder = t => sock.sendMessage(chat, { text: t }, { quoted: m })
  if (comando.soloDueno && !dueno) return responder('Solo el dueño puede usar este comando.')
  try {
    await comando.ejecutar(sock, m, { chat, args, responder, dueno, comando: orden, texto: cuerpo.slice(nombre.length).trim() })
  } catch (e) {
    console.error(e)
    await responder(`❌ Error: ${e.message}`)
  }
}
