//CÓDIGO ORIGINAL DE CANALMUSIC-BOT
import { buscar } from '../nucleo/apis.js'
import { guardar } from '../nucleo/resultados.js'

export default {
  nombre: 'yts',
  alias: ['buscar'],
  ayuda: '.yts <texto>',
  async ejecutar(sock, m, ctx) {
    const texto = ctx.args.join(' ')
    if (!texto) return ctx.responder('Uso: .yts <canción>')
    const lista = (await buscar(texto)).slice(0, 8)
    if (!lista.length) return ctx.responder('Sin resultados.')
    guardar(lista)
    const detalle = lista.map((v, i) => `*${i + 1}.* ${v.titulo}\n${(v.canal || '').trim()} · ${v.duracion}`).join('\n\n')
    const filas = tipo => lista.map((v, i) => ({
      title: `${i + 1}. ${v.titulo}`.slice(0, 60),
      description: v.duracion,
      id: `.${tipo} ${v.url}`
    }))
    await ctx.responder(`${detalle}\n\nSi no ves el menú: .audio 1 o .video 1`)
    await sock.sendMessage(ctx.chat, {
      text: 'Elige qué enviar al canal',
      footer: 'CanalMusic-Bot',
      buttons: [{
        text: 'Ver opciones',
        sections: [
          { title: '🎵 Audio', rows: filas('audio') },
          { title: '🎬 Video', rows: filas('video') }
        ]
      }]
    }, { quoted: m })
  }
}
