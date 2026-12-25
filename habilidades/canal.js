//CÓDIGO ORIGINAL DE CANALMUSIC-BOT
import { leerCanal, guardarCanal } from '../nucleo/canal.js'

export default {
  nombre: 'canal',
  alias: [],
  ayuda: '.canal [enlace o id]',
  async ejecutar(sock, m, ctx) {
    const valor = ctx.args[0]
    if (!valor) return ctx.responder(`Canal actual: ${leerCanal() || 'ninguno'}`)
    if (!ctx.dueno) return ctx.responder('Solo el dueño puede cambiar el canal.')
    const codigo = valor.match(/whatsapp\.com\/channel\/([\w-]+)/)?.[1]
    const id = codigo ? (await sock.newsletterMetadata('invite', codigo))?.id : valor
    if (!id?.endsWith('@newsletter')) return ctx.responder('No pude obtener el ID del canal.')
    guardarCanal(id)
    await ctx.responder(`Canal guardado: ${id}`)
  }
}
