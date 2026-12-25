import { leer, cambiar } from '../nucleo/datos.js'

export default {
  nombre: 'permitir',
  alias: ['quitar', 'publico', 'permitidos'],
  soloDueno: true,
  async ejecutar(sock, m, ctx) {
    const valor = (ctx.args[0] || '').toLowerCase()
    if (ctx.comando === 'publico') {
      if (!['on', 'off'].includes(valor)) return ctx.responder(`Público: ${leer().publico ? 'on' : 'off'}\nUso: .publico on|off`)
      cambiar(d => { d.publico = valor === 'on' })
      return ctx.responder(valor === 'on' ? 'Ahora responde a cualquiera.' : 'Ahora solo responde a ti y a los permitidos.')
    }
    const id = valor.replace(/\D/g, '')
    if (ctx.comando === 'permitidos' || !id) {
      return ctx.responder(`Permitidos: ${leer().permitidos.join(', ') || 'nadie'}\nLa otra persona envía .id y tú: .permitir <id>`)
    }
    cambiar(d => {
      d.permitidos = d.permitidos.filter(p => p !== id)
      if (ctx.comando === 'permitir') d.permitidos.push(id)
    })
    await ctx.responder(`${ctx.comando === 'permitir' ? 'Permitido' : 'Quitado'}: ${id}`)
  }
}
