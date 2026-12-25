import { leer, cambiar } from '../nucleo/datos.js'

const LIMA = -5 * 3600000

function proximaHora(valor = '') {
  const m = valor.toLowerCase().match(/^(\d{1,2})(?::(\d{2}))?(am|pm)?$/)
  if (!m || (!m[2] && !m[3])) return null
  let h = Number(m[1])
  const min = Number(m[2] || 0)
  if (m[3]) {
    if (h < 1 || h > 12) return null
    h = (h % 12) + (m[3] === 'pm' ? 12 : 0)
  }
  if (h > 23 || min > 59) return null
  const lima = new Date(Date.now() + LIMA)
  lima.setUTCHours(h, min, 0, 0)
  const cuando = lima.getTime() - LIMA
  return cuando > Date.now() ? cuando : cuando + 86400000
}

const mostrar = t => new Date(t).toLocaleString('es-PE', { timeZone: 'America/Lima', dateStyle: 'short', timeStyle: 'short' })

export default {
  nombre: 'programar',
  alias: ['programados'],
  async ejecutar(sock, m, ctx) {
    const [primero, ...resto] = ctx.args
    const lista = leer().programados
    if (!primero) {
      return ctx.responder(lista.map((p, i) => `${i + 1}. ${mostrar(p.cuando)} · ${p.texto}`).join('\n') || 'Nada programado.\nUso: )programar 8pm <canción>\n)programar borrar <n>')
    }
    if (primero === 'borrar') {
      const elegido = lista[Number(resto[0]) - 1]
      if (!elegido) return ctx.responder('No existe ese número.')
      cambiar(d => { d.programados.splice(Number(resto[0]) - 1, 1) })
      return ctx.responder(`Borrado: ${elegido.texto}`)
    }
    const cuando = proximaHora(primero)
    if (!cuando || !resto.length) return ctx.responder('Uso: )programar 8pm <canción> (también 20:30 u 8:30pm)')
    cambiar(d => { d.programados.push({ cuando, texto: resto.join(' '), chat: ctx.chat }) })
    await ctx.responder(`🕒 Programado para ${mostrar(cuando)} (hora de Perú)`)
  }
}
