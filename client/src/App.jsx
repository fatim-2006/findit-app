import { useState } from 'react';
import { Routes, Route, NavLink, Link, Navigate, useNavigate } from 'react-router-dom';
import { AuthCtx, useAuth } from './api.js';
import { useLang } from './i18n.jsx';
import * as P from './pages.jsx';

function Guard({ children, admin }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (admin && user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

function Nav() {
  const { user, logout } = useAuth(); const nav = useNavigate(); const { t, lang, setLang } = useLang();
  return (
    <nav><div className="wrap">
      <Link className="brand" to="/">FindIt</Link>
      <NavLink to="/browse">{t('Browse Items')}</NavLink>
      <NavLink to="/report/lost">{t('Report Lost')}</NavLink>
      <NavLink to="/report/found">{t('Report Found')}</NavLink>
      {user && <NavLink to="/my-requests">{t('My Requests')}</NavLink>}
      {user?.role === 'admin' && <NavLink to="/admin">{t('Admin Dashboard')}</NavLink>}
      {user ? <a href="#" onClick={(e) => { e.preventDefault(); logout(); nav('/'); }}>{t('Logout')} ({user.name})</a>
        : <><NavLink to="/login">{t('Login')}</NavLink><NavLink to="/register">{t('Register')}</NavLink></>}
      <button className="lang" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>{lang === 'ar' ? 'English' : 'العربية'}</button>
    </div></nav>
  );
}

export default function App() {
  const { t } = useLang();
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const login = ({ token, user }) => { localStorage.setItem('token', token); localStorage.setItem('user', JSON.stringify(user)); setUser(user); };
  const logout = () => { localStorage.removeItem('token'); localStorage.removeItem('user'); setUser(null); };
  return (
    <AuthCtx.Provider value={{ user, login, logout }}>
      <Nav />
      <main className="wrap">
        <Routes>
          <Route path="/" element={<P.Home />} />
          <Route path="/register" element={<P.Register />} />
          <Route path="/login" element={<P.Login />} />
          <Route path="/browse" element={<P.Browse />} />
          <Route path="/items/:id" element={<P.ItemDetails />} />
          <Route path="/report/:type" element={<Guard><P.Report /></Guard>} />
          <Route path="/edit/:id" element={<Guard><P.Report /></Guard>} />
          <Route path="/claim/:id" element={<Guard><P.ClaimItem /></Guard>} />
          <Route path="/my-requests" element={<Guard><P.MyRequests /></Guard>} />
          <Route path="/admin" element={<Guard admin><P.AdminDashboard /></Guard>} />
          <Route path="/admin/reports" element={<Guard admin><P.ManageReports /></Guard>} />
          <Route path="/admin/users" element={<Guard admin><P.ManageUsers /></Guard>} />
          <Route path="/about" element={<P.Static page="about" />} />
          <Route path="/privacy" element={<P.Static page="privacy" />} />
          <Route path="/terms" element={<P.Static page="terms" />} />
          <Route path="/consent" element={<P.Static page="consent" />} />
          <Route path="*" element={<p>{t('Page not found.')}</p>} />
        </Routes>
      </main>
      <footer><div className="wrap">
        <Link to="/about">{t('About')}</Link><Link to="/privacy">{t('Privacy Policy')}</Link><Link to="/terms">{t('Terms')}</Link><Link to="/consent">{t('Consent')}</Link>
      </div></footer>
    </AuthCtx.Provider>
  );
}
