import assert from 'node:assert/strict'
import { deflateSync } from 'node:zlib'
import { avatarConfigValid, defaultAvatar, decodeCustomAvatar, encodeCustomAvatar, editableAvatarConfig } from '../lib/custom-avatar.ts'

// Real minimal PNG fixture, with valid chunk CRCs; generated locally, no user data.
function png(width,height) {
  const crc = data => {
    let c = 0xffffffff
    for (const b of data) { c ^= b; for (let k=0;k<8;k++) c = (c>>>1)^((c&1)?0xedb88320:0) }
    return (c^0xffffffff)>>>0
  }
  const chunk = (name,data) => {
    const type=Buffer.from(name), size=Buffer.alloc(4), check=Buffer.alloc(4)
    size.writeUInt32BE(data.length);check.writeUInt32BE(crc(Buffer.concat([type,data])))
    return Buffer.concat([size,type,data,check])
  }
  const header=Buffer.alloc(13);header.writeUInt32BE(width,0);header.writeUInt32BE(height,4);header[8]=8;header[9]=6
  return 'data:image/png;base64,'+Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',deflateSync(Buffer.alloc((width*4+1)*height))),chunk('IEND',Buffer.alloc(0))]).toString('base64')
}
const preview=png(256,256)
const id=encodeCustomAvatar(defaultAvatar,preview)
assert.deepEqual(decodeCustomAvatar(id),{config:defaultAvatar,preview})
assert.deepEqual(editableAvatarConfig(id),defaultAvatar)
assert.equal(editableAvatarConfig('avatar-37'),undefined)
for (let n=1;n<=8;n++) assert(avatarConfigValid(editableAvatarConfig('everyday-0'+n)))
assert.equal(editableAvatarConfig('everyday-09'),undefined)
assert.equal(decodeCustomAvatar(id.replace(/v1:\d/,'v1:9')),undefined)
assert.equal(decodeCustomAvatar('custom-avatar-v1:211000201:webp:PHNjcmlwdD4='),undefined)
assert.throws(()=>encodeCustomAvatar({...defaultAvatar,skin:99},preview))
assert.throws(()=>encodeCustomAvatar(defaultAvatar,png(321,256)))
assert.throws(()=>encodeCustomAvatar(defaultAvatar,'https://example.com/avatar.png'))
assert.throws(()=>encodeCustomAvatar(defaultAvatar,'data:image/svg+xml;base64,PHN2Zz4='))
console.log('Custom avatar config, preset compatibility, raster validation and roundtrip passed')
