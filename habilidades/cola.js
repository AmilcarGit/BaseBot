import { verCola, vaciarCola } from '../nucleo/envio.js'

export default {
  nombre: 'cola',
  alias: [],
  async ejecutar(sock, m, ctx) {
    if (ctx.args[0] === 'limpiar') {
      if (!ctx.dueno) return ctx.responder('Solo el dueño puede limpiar la cola.')
      return ctx.responder(`Cancelados: ${vaciarCola()}`)
    }
    await ctx.responder(verCola().map((t, i) => `${i + 1}. ${t}`).join('\n') || 'La cola está vacía.')
  }
}
