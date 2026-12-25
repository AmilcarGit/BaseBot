//CÓDIGO ORIGINAL DE CANALMUSIC-BOT
import readline from 'node:readline/promises'
import makeWASocket, { useMultiFileAuthState, DisconnectReason } from 'baileys'
import { ajustes } from '../ajustes.js'
import { procesarMensaje } from './cerebro.js'
import { guardarCanal } from './canal.js'
import { iniciarProgramador } from './programador.js'

let intentos = 0

async function pedirNumero() {
  if (ajustes.numeroBot) return ajustes.numeroBot
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
  const numero = await rl.question('Número del bot con código de país: ')
  rl.close()
  return numero.replace(/\D/g, '')
}

async function fijarCanal(sock) {
  const codigo = ajustes.canalEnlace.match(/channel\/([\w-]+)/)?.[1]
  if (!codigo) return
  const id = (await sock.newsletterMetadata('invite', codigo))?.id
  if (!id) throw new Error('enlace de canal no válido')
  guardarCanal(id)
  console.log('Canal fijado:', id)
}

export async function conectar() {
  const { state, saveCreds } = await useMultiFileAuthState(ajustes.carpetaAlma)
  const numero = state.creds.registered ? null : await pedirNumero()
  const sock = makeWASocket({ auth: state })
  sock.ev.on('creds.update', saveCreds)

  if (numero) {
    setTimeout(async () => {
      try {
        console.log('Código de vinculación:', await sock.requestPairingCode(numero))
      } catch (e) {
        console.error('No se pudo pedir el código:', e.message)
      }
    }, 3000)
  }

  sock.ev.on('connection.update', ({ connection, lastDisconnect }) => {
    if (connection === 'open') {
      intentos = 0
      console.log('✅ CanalMusic-Bot conectado')
      iniciarProgramador(sock)
      fijarCanal(sock).catch(err => console.error('No se pudo fijar el canal:', err.message))
    }
    if (connection !== 'close') return
    if (lastDisconnect?.error?.output?.statusCode === DisconnectReason.loggedOut) {
      return console.log(`Sesión cerrada. Borra la carpeta ${ajustes.carpetaAlma} y vuelve a vincular.`)
    }
    const espera = Math.min(30000, 2000 * ++intentos)
    setTimeout(() => conectar().catch(console.error), espera)
  })

  sock.ev.on('messages.upsert', ({ messages, type }) => {
    if (type !== 'notify') return
    for (const m of messages) procesarMensaje(sock, m).catch(console.error)
  })
}
