'use client';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
import { useI18n } from '../../lib/i18n';
import { youtubeId, downloadUrl } from '../../lib/types';

export default function Detail() {
  const { t } = useI18n();
  const id = useSearchParams().get('id');
  const [it, setIt] = useState(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!id) return;
    supabase.from('media').select('*').eq('id', id).single().then(({ data }) => { setIt(data); setDone(true); });
  }, [id]);

  if (!done) return <p>{t('loading')}</p>;
  if (!it) return <p>{t('empty')}</p>;

  const yt = it.kind === 'youtube' ? youtubeId(it.url) : null;
  const canDownload = it.kind === 'photo' || it.kind === 'video_file';

  return (
    <div className="detail">
      <p><Link href="/">{t('back')}</Link></p>
      <h2>{it.title}</h2>
      <p className="meta">{it.event_date} · {t(it.type)} · {t(it.kind)}</p>
      {it.kind === 'photo' && <img src={it.url} alt={it.title} />}
      {it.kind === 'video_file' && <video src={it.url} controls />}
      {yt && <iframe src={`https://www.youtube.com/embed/${yt}`} allowFullScreen />}
      {it.kind === 'facebook' && (
        <iframe src={`https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(it.url)}&show_text=false`} allowFullScreen />
      )}
      {it.description && <p>{it.description}</p>}
      <p style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        {canDownload && <a className="btn" href={downloadUrl(it.url)} download>{t('download')}</a>}
        {!canDownload && <a className="btn" href={it.url} target="_blank" rel="noopener noreferrer">{t('open')}</a>}
      </p>
    </div>
  );
}
