import { leer, cambiar } from './datos.js'
import { buscar } from './apis.js'
import { enviarAlCanal } from './envio.js'

let reloj

// El socket cambia en cada reconexión, por eso el reloj se reinicia con el nuevo
export function iniciarProgramador(sock) {
  clearInterval(reloj)
  reloj = setInterval(() => revisar(sock).catch(e => console.error('Programador:', e.message)), 30000)
}

async function revisar(sock) {
  const vencidos = leer().programados.filter(p => p.cuando <= Date.now())
  if (!vencidos.length) return
  cambiar(d => { d.programados = d.programados.filter(p => p.cuando > Date.now()) })
  for (const { texto, chat } of vencidos) {
    const avisar = t => sock.sendMessage(chat, { text: t })
    try {
      const [primero] = await buscar(texto)
      if (!primero) await avisar(`Sin resultados para lo programado: ${texto}`)
      else await enviarAlCanal(sock, 'audio', primero.url, avisar, texto)
    } catch (e) {
      await avisar(`❌ Falló lo programado (${texto}): ${e.message}`)
    }
  }
}
