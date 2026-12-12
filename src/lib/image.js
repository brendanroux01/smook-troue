// Verklein foto's voor oplaai sodat dit vinnig oplaai en min stoorplek gebruik
export async function shrinkImage(file, max = 2048, quality = 0.85) {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' })
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height))
    const w = Math.round(bmp.width * scale)
    const h = Math.round(bmp.height * scale)
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    canvas.getContext('2d').drawImage(bmp, 0, 0, w, h)
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', quality))
    if (!blob) throw new Error('toBlob')
    return { blob, ext: 'jpg', type: 'image/jpeg' }
  } catch {
    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase()
    return { blob: file, ext: ['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif'].includes(ext) ? ext : 'jpg', type: file.type || 'image/jpeg' }
  }
}
