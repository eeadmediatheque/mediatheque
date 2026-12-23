'use client';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useI18n } from '../../lib/i18n';
import { TYPES, KINDS } from '../../lib/types';

export default function Admin() {
  const { t } = useI18n();
  const [session, setSession] = useState(null);
  const [role, setRole] = useState(null);
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState(null);
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', type: TYPES[0], kind: 'youtube', event_date: '', url: '' });
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) { setRole(null); return; }
    supabase.from('profiles').select('role').eq('id', session.user.id).single()
      .then(({ data }) => setRole(data ? data.role : 'none'));
    loadItems();
  }, [session]);

  async function loadItems() {
    const { data } = await supabase.from('media').select('*').order('created_at', { ascending: false }).limit(100);
    setItems(data || []);
  }

  async function login(e) {
    e.preventDefault();
    setMsg(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setMsg({ err: true, text: error.message });
  }

  const isFile = form.kind === 'photo' || form.kind === 'video_file';

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    try {
      let url = form.url;
      if (isFile) {
        if (!file) throw new Error('Fichier manquant');
        const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const path = `${form.type}/${Date.now()}-${safe}`;
        const up = await supabase.storage.from('medias').upload(path, file);
        if (up.error) throw up.error;
        url = supabase.storage.from('medias').getPublicUrl(path).data.publicUrl;
      }
      if (!url) throw new Error('Lien manquant');
      const { error } = await supabase.from('media').insert({
        title: form.title, description: form.description || null, type: form.type,
        kind: form.kind, event_date: form.event_date, url, created_by: session.user.id
      });
      if (error) throw error;
      setMsg({ text: t('saved') });
      setForm({ ...form, title: '', description: '', url: '' });
      setFile(null);
      loadItems();
    } catch (err) {
      setMsg({ err: true, text: err.message || String(err) });
    }
    setBusy(false);
  }

  async function remove(id) {
    if (!confirm(t('confirmDel'))) return;
    const { error } = await supabase.from('media').delete().eq('id', id);
    if (error) setMsg({ err: true, text: error.message }); else loadItems();
  }

  if (!ready) return <p>{t('loading')}</p>;

  if (!session) {
    return (
      <form className="form" onSubmit={login}>
        <h2>{t('login')}</h2>
        <label>{t('email')}<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>{t('password')}<input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        {msg && <div className="msg err">{msg.text}</div>}
        <button className="btn">{t('login')}</button>
      </form>
    );
  }

  if (role === 'none') {
    return <div><p className="msg err">{t('notStaff')}</p><button className="btn" onClick={() => supabase.auth.signOut()}>{t('logout')}</button></div>;
  }

  return (
    <>
      <p><button className="btn light" onClick={() => supabase.auth.signOut()}>{t('logout')} ({session.user.email})</button></p>
      <form className="form" onSubmit={submit}>
        <h2>{t('add')}</h2>
        <label>{t('title')}<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
        <label>{t('type')}
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            {TYPES.map((k) => <option key={k} value={k}>{t(k)}</option>)}
          </select>
        </label>
        <label>{t('date')}<input type="date" required value={form.event_date} onChange={(e) => setForm({ ...form, event_date: e.target.value })} /></label>
        <label>{t('kind')}
          <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}>
            {KINDS.map((k) => <option key={k} value={k}>{t(k)}</option>)}
          </select>
        </label>
        {isFile
          ? <label>{t('file')}<input type="file" accept={form.kind === 'photo' ? 'image/*' : 'video/*'} onChange={(e) => setFile(e.target.files[0])} /></label>
          : <label>{t('link')}<input type="url" placeholder="https://" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} /></label>}
        <label>{t('description')}<textarea rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
        {msg && <div className={msg.err ? 'msg err' : 'msg'}>{msg.text}</div>}
        <button className="btn" disabled={busy}>{busy ? t('loading') : t('save')}</button>
      </form>

      <h2>{t('list')}</h2>
      {items.map((it) => (
        <div className="row" key={it.id}>
          <span>{it.event_date} · {t(it.type)} · {it.title}</span>
          {role === 'admin' && <button className="btn danger" onClick={() => remove(it.id)}>{t('del')}</button>}
        </div>
      ))}
    </>
  );
}
