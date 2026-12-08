// Images in the media bucket are served through Vercel Image Optimization in production,
// which resizes them and picks WebP/AVIF. Widths must match `images.sizes` in vercel.json.
const MEDIA_ORIGIN = 'https://storage.googleapis.com/sieger-website-media/'
export const IMAGE_WIDTHS = [480, 800, 1200, 1600, 2400]

export function imageUrl(src, width) {
  if (!src || import.meta.env.DEV || !src.startsWith(MEDIA_ORIGIN)) return src
  const size = IMAGE_WIDTHS.find((candidate) => candidate >= width) || IMAGE_WIDTHS.at(-1)
  return `/_vercel/image?url=${encodeURIComponent(src)}&w=${size}&q=75`
}

export function imageSrcSet(src, maxWidth = IMAGE_WIDTHS.at(-1)) {
  if (!src || import.meta.env.DEV || !src.startsWith(MEDIA_ORIGIN)) return undefined
  return IMAGE_WIDTHS.filter((width) => width <= maxWidth).map((width) => `${imageUrl(src, width)} ${width}w`).join(', ')
}

export function CoverImage({ cover, sizes, maxWidth, className, eager = false }) {
  if (!cover?.url) return null
  return <img className={className} src={imageUrl(cover.url, maxWidth || 1200)} srcSet={imageSrcSet(cover.url, maxWidth)} sizes={sizes} alt={cover.alt || ''} loading={eager ? 'eager' : 'lazy'} decoding="async" data-i18n-ignore />
}
