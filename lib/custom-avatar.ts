/**
 * Custom avatar IDs are self-contained and versioned. Existing preset strings remain untouched.
 * Only bounded, validated internal raster snapshots may be resolved to image sources.
 */
export const skinTones = [
  { name: 'Porcelana', color: '#f4d5ba' }, { name: 'Clara', color: '#e5b18c' },
  { name: 'Dourada', color: '#c99769' }, { name: 'Morena clara', color: '#ad7851' },
  { name: 'Morena', color: '#815033' }, { name: 'Escura', color: '#513322' },
] as const
export const hairStyles = ['Raspado', 'Curto clássico', 'De lado', 'Cacheado', 'Ondulado médio', 'Comprido', 'Coque'] as const
export const hairColors = [
  { name: 'Preto', color: '#282423' }, { name: 'Castanho escuro', color: '#443025' },
  { name: 'Castanho', color: '#76513b' }, { name: 'Loiro', color: '#c6a065' },
  { name: 'Ruivo', color: '#a35436' }, { name: 'Grisalho', color: '#949392' },
] as const
export const beardStyles = ['Sem barba', 'Barba curta', 'Barba cheia', 'Bigode', 'Cavanhaque'] as const
export const glassesStyles = ['Sem óculos', 'Arredondados', 'Retangulares'] as const
export const outfitStyles = ['Camiseta', 'Suéter', 'Moletom', 'Jaqueta'] as const
export const shirtColors = [
  { name: 'Marfim', color: '#ece4d8' }, { name: 'Grafite', color: '#343a40' },
  { name: 'Verde oliva', color: '#74876f' }, { name: 'Azul', color: '#48769b' },
  { name: 'Terracota', color: '#bb735b' }, { name: 'Lilás', color: '#a098c4' },
  { name: 'Rosa', color: '#c78d9d' }, { name: 'Bege', color: '#b7a58b' },
] as const
export const trouserColors = [
  { name: 'Jeans azul', color: '#4f6680' }, { name: 'Jeans escuro', color: '#344459' },
  { name: 'Preto', color: '#34363a' }, { name: 'Areia', color: '#ae9781' },
  { name: 'Oliva', color: '#6e7765' }, { name: 'Cinza', color: '#85868c' },
] as const
export const bodyStyles = ['Esbelto', 'Médio', 'Mais largo', 'Curvilíneo'] as const
export const configKeys = ['skin', 'hair', 'hairColor', 'beard', 'glasses', 'outfit', 'shirtColor', 'trouserColor', 'body'] as const
export type ConfigKey = typeof configKeys[number]
export type AvatarConfig = Record<ConfigKey, number>
const limits = [skinTones.length, hairStyles.length, hairColors.length, beardStyles.length, glassesStyles.length, outfitStyles.length, shirtColors.length, trouserColors.length, bodyStyles.length]
export const defaultAvatar: AvatarConfig = { skin: 2, hair: 1, hairColor: 1, beard: 0, glasses: 0, outfit: 0, shirtColor: 2, trouserColor: 0, body: 1 }
const prefix = 'custom-avatar-v1:'
const maxPreview = 60000
const encodedImage = /^(webp|png):([A-Za-z0-9+/]+={0,2})$/

export function avatarConfigValid(config: AvatarConfig): boolean {
  return configKeys.every((key, i) => Number.isInteger(config[key]) && config[key] >= 0 && config[key] < limits[i])
}

function validImage(mime: string, bytes: string) {
  // Internal PNG/WebP only. Reject oversized/unrecognized snapshots and invalid dimensions.
  if (bytes.length > maxPreview || bytes.length < 64 || bytes.length % 4 !== 0) return false
  try {
    const head = Uint8Array.from(atob(bytes.slice(0, 64)), c => c.charCodeAt(0))
    const view = new DataView(head.buffer)
    const ascii = (a: number, b: number) => String.fromCharCode(...head.slice(a, b))
    let width = 0, height = 0
    if (mime === 'png' && head[0] === 137 && ascii(1, 4) === 'PNG' && ascii(12, 16) === 'IHDR') {
      width = view.getUint32(16); height = view.getUint32(20)
    } else if (mime === 'webp' && ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') {
      const kind = ascii(12, 16)
      if (kind === 'VP8 ' && head[23] === 157 && head[24] === 1 && head[25] === 42) {
        width = view.getUint16(26, true) & 0x3fff; height = view.getUint16(28, true) & 0x3fff
      } else if (kind === 'VP8L' && head[20] === 47) {
        width = 1 + (view.getUint32(21, true) & 0x3fff)
        height = 1 + ((view.getUint32(21, true) >> 14) & 0x3fff)
      } else if (kind === 'VP8X') {
        width = 1 + head[24] + (head[25] << 8) + (head[26] << 16)
        height = 1 + head[27] + (head[28] << 8) + (head[29] << 16)
      }
    }
    return width >= 64 && height >= 64 && width <= 320 && height <= 320
  } catch { return false }
}

export function decodeCustomAvatar(id?: string): { config: AvatarConfig; preview: string } | undefined {
  if (!id || !id.startsWith(prefix) || id.length > maxPreview + 80) return undefined
  const data = id.slice(prefix.length)
  const match = data.match(/^([0-9]{9}):(webp|png):([A-Za-z0-9+/]+={0,2})$/)
  if (!match) return undefined
  const config = Object.fromEntries(configKeys.map((key, i) => [key, Number(match[1][i])])) as AvatarConfig
  if (!avatarConfigValid(config) || !validImage(match[2], match[3])) return undefined
  return { config, preview: 'data:image/' + match[2] + ';base64,' + match[3] }
}

export function encodeCustomAvatar(config: AvatarConfig, dataUrl: string): string {
  if (!avatarConfigValid(config)) throw Error('As opções do avatar são inválidas.')
  const candidate = dataUrl.replace(/^data:image\/(webp|png);base64,/, '$1:')
  const match = candidate.match(encodedImage)
  if (!match || !validImage(match[1], match[2])) throw Error('Não foi possível gerar uma imagem válida. Tente novamente.')
  return prefix + configKeys.map(key => config[key]).join('') + ':' + candidate
}


// Everyday presets reuse the same configuration and mesh, so the user can edit them.
const everydayOptions: readonly (readonly number[])[] = [
  [1,1,1,0,0,0,1,0,1], [2,2,2,1,0,2,1,2,1], [1,0,0,0,2,0,0,1,2],
  [4,3,0,0,0,0,2,1,0], [1,5,1,0,0,1,7,0,3], [5,6,0,0,0,0,0,2,1],
  [3,4,1,0,1,3,3,0,0], [1,2,3,1,0,0,3,3,1],
]
export function everydayAvatarConfig(id?: string): AvatarConfig | undefined {
  const match = id?.match(/^everyday-(0[1-8])$/)
  if (!match) return undefined
  const values=everydayOptions[Number(match[1])-1]
  return Object.fromEntries(configKeys.map((key,index)=>[key,values[index]])) as AvatarConfig
}
export function editableAvatarConfig(id?: string) {
  return decodeCustomAvatar(id)?.config ?? everydayAvatarConfig(id)
}
