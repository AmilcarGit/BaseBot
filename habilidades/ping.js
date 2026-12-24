//CÓDIGO ORIGINAL DE CANALMUSIC-BOT
export default {
  nombre: 'ping',
  alias: ['menu'],
  ayuda: '.ping',
  async ejecutar(sock, m, ctx) {
    await ctx.responder('🏓 Vivo\n\n.yts <texto>\n.play <canción>\n.audio <n o enlace>\n.video <n o enlace>\n.canal <enlace>')
  }
}
