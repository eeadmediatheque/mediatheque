export const TYPES = ['culte', 'semaine_priere', 'heure_solution', 'enseignement', 'special'];
export const KINDS = ['photo', 'video_file', 'youtube', 'facebook', 'tiktok'];

export function youtubeId(url) {
  const m = url.match(/(?:v=|youtu\.be\/|embed\/|live\/|shorts\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

export function thumbOf(item) {
  if (item.thumbnail) return item.thumbnail;
  if (item.kind === 'photo') return item.url;
  if (item.kind === 'youtube') {
    const id = youtubeId(item.url);
    if (id) return `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
  }
  return null;
}

export function downloadUrl(url) {
  if (url.includes('/storage/v1/object/public/')) return url + (url.includes('?') ? '&' : '?') + 'download=';
  return url;
}
