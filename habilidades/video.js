//CÓDIGO ORIGINAL DE CANALMUSIC-BOT
import { enviarAlCanal } from '../nucleo/envio.js'
import { resolver } from '../nucleo/resultados.js'

export default {
  nombre: 'video',
  alias: [],
  ayuda: '.video <número o enlace>',
  async ejecutar(sock, m, ctx) {
    const url = resolver(ctx.args[0])
    if (!url) return ctx.responder('Usa .yts primero o pega un enlace de YouTube.')
    await enviarAlCanal(sock, 'video', url, ctx.responder)
  }
}
