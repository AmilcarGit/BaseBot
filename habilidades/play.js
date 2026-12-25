//CÓDIGO ORIGINAL DE CANALMUSIC-BOT
import { buscar } from '../nucleo/apis.js'
import { enviarAlCanal } from '../nucleo/envio.js'

export default {
  nombre: 'play',
  alias: [],
  ayuda: ')play <canción>',
  async ejecutar(sock, m, ctx) {
    const texto = ctx.args.join(' ')
    if (!texto) return ctx.responder('Uso: )play <canción>')
    await ctx.responder('🔎 Buscando...')
    const [primero] = await buscar(texto)
    if (!primero) return ctx.responder('Sin resultados.')
    await enviarAlCanal(sock, 'audio', primero.url, ctx.responder, texto)
  }
}
