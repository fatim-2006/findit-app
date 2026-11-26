import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, upload, useAuth } from './api.js';
import { useLang } from './i18n.jsx';

const CATS = ['Electronics', 'Bags', 'Keys', 'Cards & IDs', 'Clothing', 'Books', 'Accessories', 'Other'];
const fmt = (d) => (d ? String(d).slice(0, 10) : '');
const useFetch = (path, deps = []) => {
  const [data, setData] = useState(null); const [err, setErr] = useState('');
  const load = () => api(path).then(setData).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, deps); // eslint-disable-line
  return [data, err, load];
};
const Tag = ({ v }) => { const { t } = useLang(); return <span className={'tag ' + v}>{t(v)}</span>; };
const Err = ({ e }) => { const { t } = useLang(); return e ? <div className="err">{t(e)}</div> : null; };

function ItemCard({ i }) {
  const { t } = useLang();
  return (
    <div className="card">
      {i.image && <img className="thumb" src={i.image} alt={i.title} />}
      <Tag v={i.type} /> {i.status === 'returned' && <Tag v="returned" />}
      <h3>{i.title}</h3>
      <div className="meta">{t(i.category)} · {i.location || t('Location not set')} · {fmt(i.event_date)}</div>
      <p><Link to={`/items/${i.id}`}>{t('View details')}</Link></p>
    </div>
  );
}

export function Home() {
  const { t } = useLang(); const [items] = useFetch('/items');
  return (
    <>
      <section className="hero">
        <h1>{t('Lost something on campus? Find it here.')}</h1>
        <p>{t('Report what you lost or found, then claim your item through one organized system instead of scattered WhatsApp groups.')}</p>
        <Link className="btn" to="/report/lost">{t('Report lost item')}</Link>{' '}
        <Link className="btn alt" to="/report/found">{t('Report found item')}</Link>
      </section>
      <h2>{t('Latest items')}</h2>
      <div className="grid">{(items || []).slice(0, 6).map((i) => <ItemCard key={i.id} i={i} />)}</div>
      {items?.length === 0 && <p className="meta">{t('No reports yet. Be the first to post one.')}</p>}
    </>
  );
}

export function Register() {
  const { t } = useLang(); const { login } = useAuth(); const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '', consent: false }); const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const submit = async (e) => { e.preventDefault(); try { login(await api('/register', { method: 'POST', body: f })); nav('/'); } catch (x) { setErr(x.message); } };
  return (
    <form className="card" onSubmit={submit}>
      <h1>{t('Create account')}</h1>
      <label>{t('Full name')}<input required value={f.name} onChange={set('name')} /></label>
      <label>{t('Email')}<input type="email" required value={f.email} onChange={set('email')} /></label>
      <label>{t('Password (6+ characters)')}<input type="password" required minLength={6} value={f.password} onChange={set('password')} /></label>
      <label style={{ display: 'flex', gap: 8, fontWeight: 400 }}>
        <input type="checkbox" style={{ width: 'auto' }} checked={f.consent} onChange={set('consent')} />
        <span>{t('I agree to the')} <Link to="/consent">{t('data collection consent')}</Link> {t('and')} <Link to="/terms">{t('terms')}</Link>.</span>
      </label>
      <Err e={err} />
      <button className="btn">{t('Create account')}</button>
    </form>
  );
}

export function Login() {
  const { t } = useLang(); const { login } = useAuth(); const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '' }); const [err, setErr] = useState('');
  const submit = async (e) => { e.preventDefault(); try { login(await api('/login', { method: 'POST', body: f })); nav('/'); } catch (x) { setErr(x.message); } };
  return (
    <form className="card" onSubmit={submit}>
      <h1>{t('Log in')}</h1>
      <label>{t('Email')}<input type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
      <label>{t('Password')}<input type="password" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
      <Err e={err} />
      <button className="btn">{t('Log in')}</button>
      <span className="meta">{t('No account?')} <Link to="/register">{t('Register')}</Link></span>
    </form>
  );
}

export function Browse() {
  const { t } = useLang();
  const [q, setQ] = useState(''); const [type, setType] = useState(''); const [category, setCategory] = useState('');
  const [items, err] = useFetch(`/items?${new URLSearchParams({ q, type, category })}`, [q, type, category]);
  return (
    <>
      <h1>{t('Browse items')}</h1>
      <div className="row">
        <input placeholder={t('Search by name, description or location')} value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={type} onChange={(e) => setType(e.target.value)}><option value="">{t('Lost & found')}</option><option value="lost">{t('Lost')}</option><option value="found">{t('Found')}</option></select>
        <select value={category} onChange={(e) => setCategory(e.target.value)}><option value="">{t('All categories')}</option>{CATS.map((c) => <option key={c} value={c}>{t(c)}</option>)}</select>
      </div>
      <Err e={err} />
      <div className="grid">{(items || []).map((i) => <ItemCard key={i.id} i={i} />)}</div>
      {items?.length === 0 && <p className="meta">{t('No items match your search.')}</p>}
    </>
  );
}

export function Report() {
  const { t } = useLang(); const { type, id } = useParams(); const nav = useNavigate();
  const [f, setF] = useState({ title: '', description: '', category: CATS[0], location: '', event_date: '', image: null }); const [err, setErr] = useState('');
  useEffect(() => { if (id) api('/items/' + id).then((d) => setF({ ...d, event_date: fmt(d.event_date) })).catch((e) => setErr(e.message)); }, [id]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const pick = async (e) => { const file = e.target.files[0]; if (!file) return; try { setF({ ...f, image: await upload(file) }); setErr(''); } catch (x) { setErr(x.message); } };
  const submit = async (e) => {
    e.preventDefault();
    try {
      if (id) await api('/items/' + id, { method: 'PUT', body: f }); else await api('/items', { method: 'POST', body: { ...f, type } });
      nav('/my-requests');
    } catch (x) { setErr(x.message); }
  };
  const k = id ? f.type : type;
  return (
    <form className="card" onSubmit={submit}>
      <h1>{id ? t('Edit report') : k === 'lost' ? t('Report a lost item') : t('Report a found item')}</h1>
      <label>{t('Item name')}<input required value={f.title} onChange={set('title')} /></label>
      <label>{t('Description')}<textarea rows={3} value={f.description || ''} onChange={set('description')} /></label>
      <label>{t('Category')}<select value={f.category} onChange={set('category')}>{CATS.map((c) => <option key={c} value={c}>{t(c)}</option>)}</select></label>
      <label>{t('Location')}<input value={f.location || ''} onChange={set('location')} placeholder={t('e.g. Library, 2nd floor')} /></label>
      <label>{k === 'lost' ? t('Date lost') : t('Date found')}<input type="date" value={f.event_date} onChange={set('event_date')} /></label>
      <label>{t('Photo (optional)')}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={pick} /></label>
      {f.image && <div><img className="thumb" src={f.image} alt="" /><button type="button" className="btn alt sm" onClick={() => setF({ ...f, image: null })}>{t('Remove photo')}</button></div>}
      <Err e={err} />
      <button className="btn">{id ? t('Save changes') : t('Submit report')}</button>
    </form>
  );
}

export function ItemDetails() {
  const { t } = useLang(); const { id } = useParams(); const { user } = useAuth();
  const [i, err] = useFetch('/items/' + id);
  if (err) return <Err e={err} />;
  if (!i) return <p>{t('Loading…')}</p>;
  return (
    <div className="card">
      {i.image && <img className="thumb big" src={i.image} alt={i.title} />}
      <Tag v={i.type} /> <Tag v={i.status} />
      <h1>{i.title}</h1>
      <p>{i.description || t('No description.')}</p>
      <p className="meta">{t('Category')}: {t(i.category)} · {t('Location')}: {i.location || '-'} · {t('Date')}: {fmt(i.event_date)} · {t('Reported by')} {i.reporter}</p>
      {i.type === 'found' && i.status === 'open' && (user
        ? <Link className="btn" to={`/claim/${i.id}`}>{t('This is mine – claim it')}</Link>
        : <p><Link to="/login">{t('Log in')}</Link> {t('to claim this item.')}</p>)}
    </div>
  );
}

export function ClaimItem() {
  const { t } = useLang(); const { id } = useParams(); const nav = useNavigate();
  const [proof, setProof] = useState(''); const [err, setErr] = useState('');
  const submit = async (e) => { e.preventDefault(); try { await api('/claims', { method: 'POST', body: { item_id: +id, proof } }); nav('/my-requests'); } catch (x) { setErr(x.message); } };
  return (
    <form className="card" onSubmit={submit}>
      <h1>{t('Claim item')}</h1>
      <label>{t('Proof of ownership')}<textarea required rows={4} value={proof} onChange={(e) => setProof(e.target.value)}
        placeholder={t('Describe details only the owner would know: marks, contents, serial number, lock-screen…')} /></label>
      <Err e={err} />
      <button className="btn">{t('Send request')}</button>
    </form>
  );
}

export function MyRequests() {
  const { t } = useLang(); const [claims] = useFetch('/my/claims'); const [items, , reload] = useFetch('/my/items');
  const del = async (id) => { if (confirm(t('Delete this report?'))) { await api('/items/' + id, { method: 'DELETE' }); reload(); } };
  return (
    <>
      <h1>{t('My requests')}</h1>
      <h2>{t('Claims I sent')}</h2>
      {claims?.length === 0 && <p className="meta">{t('You have not claimed any item yet.')}</p>}
      <div className="scroll">{claims?.length > 0 && <table><thead><tr><th>{t('Item')}</th><th>{t('Status')}</th><th>{t('Date')}</th></tr></thead>
        <tbody>{claims.map((c) => <tr key={c.id}><td><Link to={`/items/${c.item_id}`}>{c.title}</Link></td><td><Tag v={c.status} /></td><td>{fmt(c.created_at)}</td></tr>)}</tbody></table>}</div>
      <h2>{t('My reports')}</h2>
      {items?.length === 0 && <p className="meta">{t('You have no reports yet.')}</p>}
      <div className="grid">{(items || []).map((i) => (
        <div className="card" key={i.id}>{i.image && <img className="thumb" src={i.image} alt={i.title} />}<Tag v={i.type} /> <Tag v={i.status} />
          <h3>{i.title}</h3><div className="row"><Link className="btn alt sm" to={`/edit/${i.id}`}>{t('Edit')}</Link>
            <button className="btn danger sm" onClick={() => del(i.id)}>{t('Delete')}</button></div></div>))}</div>
    </>
  );
}

const AdminTabs = () => { const { t } = useLang(); return <div className="row"><Link className="btn alt sm" to="/admin">{t('Dashboard')}</Link><Link className="btn alt sm" to="/admin/reports">{t('Manage Reports')}</Link><Link className="btn alt sm" to="/admin/users">{t('Manage Users')}</Link></div>; };

export function AdminDashboard() {
  const { t } = useLang(); const [s] = useFetch('/admin/stats'); const [claims, , reload] = useFetch('/admin/claims');
  const decide = async (id, status) => { await api('/admin/claims/' + id, { method: 'PUT', body: { status } }); reload(); };
  return (
    <>
      <h1>{t('Admin dashboard')}</h1><AdminTabs />
      {s && <div className="stats">{Object.entries(s).map(([k, v]) => <div className="card" key={k}><b>{v}</b>{t(k)}</div>)}</div>}
      <h2>{t('Return requests')}</h2>
      <div className="scroll"><table><thead><tr><th>{t('Item')}</th><th>{t('Claimant')}</th><th>{t('Proof')}</th><th>{t('Status')}</th><th></th></tr></thead>
        <tbody>{(claims || []).map((c) => (
          <tr key={c.id}><td>{c.title}</td><td>{c.claimant}<br /><span className="meta">{c.email}</span></td><td>{c.proof}</td><td><Tag v={c.status} /></td>
            <td>{c.status === 'pending' && <><button className="btn ok sm" onClick={() => decide(c.id, 'approved')}>{t('Approve')}</button> <button className="btn danger sm" onClick={() => decide(c.id, 'rejected')}>{t('Reject')}</button></>}</td></tr>))}</tbody></table></div>
    </>
  );
}

export function ManageReports() {
  const { t } = useLang(); const [items, , reload] = useFetch('/items');
  const del = async (id) => { if (confirm(t('Delete this report?'))) { await api('/items/' + id, { method: 'DELETE' }); reload(); } };
  return (
    <>
      <h1>{t('Manage reports')}</h1><AdminTabs />
      <div className="scroll"><table><thead><tr><th>{t('Title')}</th><th>{t('Type')}</th><th>{t('Status')}</th><th></th></tr></thead>
        <tbody>{(items || []).map((i) => <tr key={i.id}><td><Link to={`/items/${i.id}`}>{i.title}</Link></td><td><Tag v={i.type} /></td><td><Tag v={i.status} /></td>
          <td><Link className="btn alt sm" to={`/edit/${i.id}`}>{t('Edit')}</Link> <button className="btn danger sm" onClick={() => del(i.id)}>{t('Delete')}</button></td></tr>)}</tbody></table></div>
    </>
  );
}

export function ManageUsers() {
  const { t } = useLang(); const { user } = useAuth(); const [users, , reload] = useFetch('/admin/users'); const [err, setErr] = useState('');
  const act = (p) => p.then(reload).catch((e) => setErr(e.message));
  return (
    <>
      <h1>{t('Manage users')}</h1><AdminTabs /><Err e={err} />
      <div className="scroll"><table><thead><tr><th>{t('Name')}</th><th>{t('Email')}</th><th>{t('Role')}</th><th></th></tr></thead>
        <tbody>{(users || []).map((u) => (
          <tr key={u.id}><td>{u.name}</td><td>{u.email}</td>
            <td><select value={u.role} onChange={(e) => act(api('/admin/users/' + u.id, { method: 'PUT', body: { role: e.target.value } }))}><option value="user">{t('user')}</option><option value="admin">{t('admin')}</option></select></td>
            <td>{u.id !== user.id && <button className="btn danger sm" onClick={() => confirm(t('Delete this user?')) && act(api('/admin/users/' + u.id, { method: 'DELETE' }))}>{t('Delete')}</button>}</td></tr>))}</tbody></table></div>
    </>
  );
}

const TEXT = {
  about: ['About FindIt', 'FindIt is a campus lost and found system. Students report lost items, post items they found, and claim items with proof of ownership. Admins review every claim before an item is returned.'],
  privacy: ['Privacy Policy', 'We store your name, email, and the reports and claims you submit. Passwords are encrypted with bcrypt and never stored as plain text. Your data is used only to run the lost and found service and is not sold or shared outside the university.'],
  terms: ['Terms', 'Post only accurate information. Do not claim items that are not yours. Admins may remove reports or accounts that are false or abusive.'],
  consent: ['Data collection consent', 'By registering you agree that FindIt collects and stores your name, email, and the reports and claims you submit, in order to match lost items with their owners. You can ask an admin to delete your account and data at any time.'],
};
export function Static({ page }) { const { t } = useLang(); const [h, b] = TEXT[page]; return <div className="card"><h1>{t(h)}</h1><p>{t(b)}</p></div>; }
