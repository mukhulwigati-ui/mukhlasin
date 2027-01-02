/**
 * Resize published Sanity image assets at their existing CDN, rather than
 * shipping originals to cards or carousels. Other providers/local paths are
 * left untouched. Preserve any existing crop, aspect ratio and hotspot.
 */
export function publicImageProps(src: string, sizes: string, widths: number[] = [320, 480, 640, 960]) {
  try {
    const original = new URL(src);
    const dimensions = original.pathname.match(/-([1-9]\d*)x([1-9]\d*)\.(?:png|jpe?g|webp)$/i);
    if (original.protocol !== 'https:' || original.hostname !== 'cdn.sanity.io' ||
        !original.pathname.startsWith('/images/') || !dimensions ||
        original.username || original.password || original.port) {
      return { src };
    }
    const assetWidth = Number(dimensions[1]);
    const rect = original.searchParams.get('rect')?.split(',').map(Number);
    const cropWidth = rect?.length === 4 && rect.every(Number.isFinite) && rect[2] > 0
      ? Math.min(assetWidth, rect[2]) : assetWidth;
    const originalWidth = Number(original.searchParams.get('w'));
    const originalHeight = Number(original.searchParams.get('h'));
    if (originalHeight > 0 && !(originalWidth > 0)) return { src };
    const max = Math.min(cropWidth, originalWidth > 0 ? originalWidth : cropWidth, Math.max(...widths));
    const candidates = [...new Set([...widths.filter((width) => width > 0 && width <= max), max])].sort((a,b) => a-b);
    if (!Number.isFinite(max) || max <= 0 || candidates.length === 0) return { src };

    function variant(width: number) {
      const url = new URL(src);
      url.searchParams.set('w', String(width));
      if (originalWidth > 0 && originalHeight > 0) {
        url.searchParams.set('h', String(Math.max(1, Math.round(width * originalHeight / originalWidth))));
      }
      if (!url.searchParams.has('fit')) url.searchParams.set('fit', 'max');
      url.searchParams.set('q', '76');
      // WebP is explicitly selected for modern browsers.
      // Keep the source as a one-time fallback if the CDN transform fails.
      url.searchParams.delete('auto');
      url.searchParams.set('fm', 'webp');
      return url.href;
    }
    return {
      src: variant(candidates[Math.min(1, candidates.length - 1)]),
      srcSet: candidates.map((width) => `${variant(width)} ${width}w`).join(', '),
      sizes,
    };
  } catch {
    return { src };
  }
}

/** If a CDN variant is unavailable, retry the actual published image once. */
export function restoreOriginalImage(element: HTMLImageElement, original: string) {
  if (!element.hasAttribute('srcset')) return false;
  element.removeAttribute('srcset');
  element.removeAttribute('sizes');
  element.src = original;
  return true;
}
