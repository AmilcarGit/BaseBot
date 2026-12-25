//CÓDIGO ORIGINAL DE CANALMUSIC-BOT
const datos = process.env.DATA_DIR || '.'

export const ajustes = {
  duenos: (process.env.DUENOS || '').split(',').map(n => n.replace(/\D/g, '')).filter(Boolean),
  numeroBot: (process.env.NUMERO_BOT || '').replace(/\D/g, ''),
  canalId: '',
  canalEnlace: process.env.CANAL_ENLACE || '',
  publico: process.env.PUBLICO === '1',
  prefijos: [')'],
  dixKey: process.env.DIX_KEY,
  dixBuscar: 'https://dixhub.one/v1/sh/ytsearch',
  zorvyn: 'https://www.zorvyn.duckdns.org/api',
  calidadAudio: '128kbps',
  calidadesVideo: ['720p', '480p', '360p'],
  maxMB: 100,
  carpetaAlma: `${datos}/alma`,
  archivoCanal: `${datos}/canal.json`,
  archivoDatos: `${datos}/datos.json`
}
