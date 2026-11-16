export const FALLBACK_IMAGE = '/img/logochakanaink.jpeg';

export function normalizeImagePath(value) {
  if (typeof value !== 'string' || !value.trim()) return FALLBACK_IMAGE;
  const source = value.trim().replace(/\\/g, '/');
  if (/^(data:|https?:|\/\/)/i.test(source)) return source;

  let path = source.replace(/^\.\//, '').replace(/^\/?public\//i, '').replace(/^\/+/, '');
  path = path.replace(/^imagen\//i, 'img/');
  if (!path.startsWith('img/')) path = `img/${path}`;
  return `/${path}`;
}

export function getArtistAvatar(artist) {
  const name = (artist?.nombre || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (name.includes('josue')) return '/img/adtatuadorjosuink.jpeg';
  if (name.includes('stev')) return '/img/tatuadorstevblack.jpeg';
  return normalizeImagePath(artist?.avatar || artist?.foto_url);
}

export function handleImageFallback(event) {
  event.currentTarget.onerror = null;
  event.currentTarget.src = FALLBACK_IMAGE;
}
