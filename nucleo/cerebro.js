//CÓDIGO ORIGINAL DE CANALMUSIC-BOT
import fs from 'node:fs'
import { ajustes } from '../ajustes.js'

const comandos = new Map()
const vistos = new Set()

export async function cargarHabilidades() {
  const carpeta = new URL('../habilidades/', import.meta.url)
  for (const archivo of fs.readdirSync(carpeta).filter(a => a.endsWith('.js'))) {
    const { default: c } = await import(new URL(archivo, carpeta))
    for (const n of [c.nombre, ...c.alias]) comandos.set(n, c)
  }
}

function esDueno(key) {
  return [key.remoteJid, key.remoteJidAlt, key.senderPn]
    .filter(j => /@(s\.whatsapp\.net|lid)$/.test(j || ''))
    .some(j => ajustes.duenos.includes(j.split(/[:@]/)[0]))
}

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
    || ''
}

export async function procesarMensaje(sock, m) {
  const { key } = m
  const chat = key.remoteJid || ''
  if (key.fromMe || chat.endsWith('@g.us') || chat.endsWith('@newsletter') || chat === 'status@broadcast') return
  const dueno = esDueno(key)
  console.log(`Mensaje de ${chat} (${key.remoteJidAlt || 'sin alt'}), dueño: ${dueno}`)
  if (!(dueno || ajustes.publico) || vistos.has(key.id)) return
  vistos.add(key.id)
  if (vistos.size > 500) vistos.delete(vistos.values().next().value)
  const texto = extraerTexto(m.message).trim()
  const prefijo = ajustes.prefijos.find(p => texto.startsWith(p))
  if (!prefijo) return
  const [nombre, ...args] = texto.slice(prefijo.length).trim().split(/\s+/)
  const comando = comandos.get(nombre.toLowerCase())
  if (!comando) return
  const responder = t => sock.sendMessage(chat, { text: t }, { quoted: m })
  try {
    await comando.ejecutar(sock, m, { chat, args, responder, dueno })
  } catch (e) {
    console.error(e)
    await responder(`❌ Error: ${e.message}`)
  }
}
