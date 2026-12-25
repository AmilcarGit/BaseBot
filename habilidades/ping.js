const MENU = `🎵 *CanalMusic-Bot*

*Música*
.play <canción>
.yts <texto>
.audio <n o enlace>
.video <n o enlace>
.cola

*Canal* (dueño)
.canal <enlace>
.texto <mensaje>
.imagen <texto>
.programar 8pm <canción>
.programados

*Permisos* (dueño)
.publico on|off
.permitir <id>
.quitar <id>
.permitidos

.id · .ping`

export default {
  nombre: 'menu',
  alias: ['ping', 'id'],
  async ejecutar(sock, m, ctx) {
    if (ctx.comando === 'ping') return ctx.responder('🏓 Vivo')
    if (ctx.comando === 'id') return ctx.responder(`Tu id: ${ctx.chat.split(/[:@]/)[0]}`)
    await ctx.responder(MENU)
  }
}
