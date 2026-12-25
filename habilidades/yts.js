//CÓDIGO ORIGINAL DE CANALMUSIC-BOT
import { buscar } from '../nucleo/apis.js'
import { guardar } from '../nucleo/resultados.js'

export default {
  nombre: 'yts',
  alias: ['buscar'],
  ayuda: ')yts <texto>',
  async ejecutar(sock, m, ctx) {
    const texto = ctx.args.join(' ')
    if (!texto) return ctx.responder('Uso: )yts <canción>')
    const lista = (await buscar(texto)).slice(0, 8)
    if (!lista.length) return ctx.responder('Sin resultados.')
    guardar(lista)
    const detalle = lista.map((v, i) => `*${i + 1}.* ${v.titulo}\n${(v.canal || '').trim()} · ${v.duracion}`).join('\n\n')
    await ctx.responder(`${detalle}\n\nEnvía )audio 1 o )video 1`)
  }
}
