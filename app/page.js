'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../lib/supabase';
import { useI18n } from '../lib/i18n';
import { TYPES, thumbOf } from '../lib/types';

export default function Home() {
  const { t } = useI18n();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [type, setType] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  async function load(f = { type, from, to }) {
    setLoading(true);
    let q = supabase.from('media').select('*').order('event_date', { ascending: false }).limit(200);
    if (f.type) q = q.eq('type', f.type);
    if (f.from) q = q.gte('event_date', f.from);
    if (f.to) q = q.lte('event_date', f.to);
    const { data } = await q;
    setItems(data || []);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  function reset() { setType(''); setFrom(''); setTo(''); load({ type: '', from: '', to: '' }); }

  return (
    <>
      <div className="filters">
        <label>{t('type')}
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">{t('all')}</option>
            {TYPES.map((k) => <option key={k} value={k}>{t(k)}</option>)}
          </select>
        </label>
        <label>{t('from')}<input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label>{t('to')}<input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
        <button className="btn" onClick={() => load()}>{t('search')}</button>
        <button className="btn light" onClick={reset}>{t('reset')}</button>
      </div>
      {loading ? <p>{t('loading')}</p> : items.length === 0 ? <p>{t('empty')}</p> : (
        <div className="grid">
          {items.map((it) => {
            const th = thumbOf(it);
            return (
              <Link key={it.id} className="card" href={`/media/?id=${it.id}`}>
                <div className="thumb">{th ? <img src={th} alt={it.title} loading="lazy" /> : <span>{t(it.kind)}</span>}</div>
                <div className="body">
                  <h3>{it.title}</h3>
                  <div className="meta">{it.event_date} · {t(it.type)} · {t(it.kind)}</div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
