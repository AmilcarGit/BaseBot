import { downloadMediaMessage } from 'baileys'
import { leerCanal } from '../nucleo/canal.js'

export default {
  nombre: 'texto',
  alias: ['imagen'],
  soloDueno: true,
  async ejecutar(sock, m, ctx) {
    const canal = leerCanal()
    if (!canal) return ctx.responder('Falta el canal. Usa .canal <enlace>')
    if (ctx.comando === 'texto') {
      if (!ctx.texto) return ctx.responder('Uso: .texto <mensaje>')
      await sock.sendMessage(canal, { text: ctx.texto })
    } else {
      const citado = m.message?.extendedTextMessage?.contextInfo?.quotedMessage
      const origen = m.message?.imageMessage ? m : citado?.imageMessage && { key: m.key, message: citado }
      if (!origen) return ctx.responder('Envía una foto con .imagen <texto> o responde a una foto con ese comando.')
      const image = await downloadMediaMessage(origen, 'buffer', {})
      await sock.sendMessage(canal, { image, caption: ctx.texto })
    }
    await ctx.responder('✅ Publicado en el canal')
  }
}
