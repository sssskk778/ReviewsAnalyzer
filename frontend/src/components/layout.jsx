import { cloneElement, createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useMatches, useParams } from 'react-router-dom';
import { signIn, signOut, useAuth } from '../api/auth.js';
import { api } from '../api/reviews.js';
import { analysisTrail } from '../analysisNavigation.js';
import { useAction } from '../hooks/useAction.js';
import { useResource } from '../hooks/useResource.js';
import { Brand, Button, EmptyState, ErrorState, Icon, Loading } from './ui.jsx';
import { Notifications } from './Notifications.jsx';
import { ProfileAvatar, useProfileAvatar } from './ProfileAvatar.jsx';
import { DashboardEvents, useDashboardReload } from './DashboardEvents.jsx';

const publicLinks = [['/', 'Главная'], ['/contacts', 'Контакты'], ['/pricing', 'Тарифы']];
const dashboardLinks = [
  ['/', 'Главная', 'home'],
  ['/projects', 'Мои товары', 'box'],
  ['/history', 'История анализов', 'time'],
  ['/profile', 'Профиль', 'user'],
  ['/settings', 'Настройки', 'sliders'],
];
const profileContext = createContext(null);
const numericId = /^[1-9]\d{0,18}$/;

export const email = 'support_analyzer@gmail.com';
export const phone = '+7 (905) 335 39 61';
export const tel = '+79053353961';

export function PublicLayout() {
  return <div className="public-layout">
    <header className="public-header">
      <Brand />
      <nav aria-label="Основная навигация">{publicLinks.map(([to, label]) => <NavLink key={to} to={to} end>{label}</NavLink>)}</nav>
      <Button to="/projects" variant="primary">В кабинет <Icon name="up" /></Button>
    </header>
    <Outlet />
    <footer className="public-footer">
      <div className="public-container footer-grid">
        <div className="footer-contacts">
          <Brand />
          <a className="footer-phone" href={`tel:${tel}`}>{phone}</a>
          <a href={`mailto:${email}`}>{email}</a>
        </div>
        <div className="footer-links">
          <strong>Разделы</strong>
          <Link to="/#about">О проекте</Link>
          <Link to="/#faq">Частые вопросы</Link>
          <Link to="/pricing">Тарифы</Link>
          <Link to="/contacts">Связаться с нами</Link>
        </div>
        <div className="footer-links">
          <strong>Социальные сети</strong>
          <span>Telegram и ВК · ссылки пока недоступны</span>
        </div>
      </div>
    </footer>
  </div>;
}

export function RequireAuth() {
  const auth = useAuth();
  const location = useLocation();
  const [failure, setFailure] = useState('');
  const attempt = useRef('');
  const path = location.pathname + location.search + location.hash;

  useEffect(() => {
    if (auth.authenticated || auth.error || attempt.current === path) return;
    attempt.current = path;
    signIn(path).catch(() => setFailure('Не удалось открыть страницу Keycloak.'));
  }, [auth.authenticated, auth.error, path]);

  if (auth.authenticated) return <Outlet />;
  const error = failure || auth.error;

  function retry() {
    setFailure('');
    signIn(path).catch(() => setFailure('Не удалось открыть страницу Keycloak.'));
  }

  return <div className="auth-gate">
    <header className="public-header"><Brand /><Link to="/">На главную</Link></header>
    <main className="public-container">
      {error ? <ErrorState error={{ message: error }} retry={retry} /> : <Loading className="loading--auth" />}
    </main>
  </div>;
}

export function useProfile() {
  return useContext(profileContext);
}

export function DashboardLayout() {
  return <DashboardEvents><DashboardContent /></DashboardEvents>;
}

function DashboardContent() {
  const profile = useResource(api.me, { keepDataOnReload: true });
  useDashboardReload('analysis-changed', profile.reload);
  const logout = useAction();
  const [menu, setMenu] = useState(false);
  const matches = useMatches();
  const location = useLocation();
  const { id } = useParams();
  const user = profile.data;
  const avatar = useProfileAvatar(user?.avatarUrl);
  const handle = matches.at(-1)?.handle;
  const analysisId = handle?.analysis && numericId.test(id) ? id : null;
  const loadAnalysis = useCallback(signal => api.analysis(analysisId, signal), [analysisId]);
  const analysis = useResource(analysisId ? loadAnalysis : null, { keepDataOnReload: true });
  useDashboardReload('analysis-changed', analysis.reload, { analysisId, enabled: !!analysisId });
  const crumbs = handle?.analysis ? analysisTrail(analysis.data, location) : handle?.crumbs?.() ?? [];
  const activeSection = handle?.analysis ? crumbs[0]?.[1]?.split('?')[0] : null;
  const userLabel = user?.name || user?.email || 'Профиль';
  const profilePage = /^\/profile\/?$/.test(location.pathname);

  return <profileContext.Provider value={{ ...profile, avatar }}>
    <div className={profilePage ? 'dashboard dashboard--profile' : 'dashboard'}>
      <aside className="sidebar">
        <div className="sidebar-brand"><Brand /></div>
        <nav className="sidebar-nav" aria-label="Разделы кабинета">
          {dashboardLinks.map(([to, label, icon], index) => <NavLink
            key={to} to={to} end={to === '/'} title={label}
            className={({ isActive }) => `sidebar-link ${index === 3 ? 'sidebar-link--split' : ''} ${isActive || to === activeSection ? 'is-active' : ''}`}
          ><Icon name={icon} size={19} /><span>{label}</span></NavLink>)}
        </nav>
        <div className="sidebar-account">
          {menu && <div className="account-menu">
            <Link to="/profile" onClick={() => setMenu(false)}>Профиль</Link>
            <Link to="/settings" onClick={() => setMenu(false)}>Настройки</Link>
            <Button busy={logout.pending} onClick={() => logout.run(signOut)}>Выйти</Button>
            {logout.error && <ErrorState error={logout.error} inline />}
          </div>}
          <button type="button" className="account-trigger" onClick={() => setMenu(value => !value)} aria-expanded={menu} aria-label={`Аккаунт · ${userLabel}`}>
            <ProfileAvatar user={user} avatar={avatar} />
            <span>{userLabel}</span><Icon name="up" size={15} />
          </button>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <nav className="breadcrumbs" aria-label="Хлебные крошки">
            {crumbs.map(([label, to], index) => <span key={label}>
              {to ? <Link to={to}>{label}</Link> : <span aria-current={index === crumbs.length - 1 ? 'page' : undefined}>{label}</span>}
              {(index < crumbs.length - 1 || (crumbs.length === 1 && !handle?.analysis && !profilePage))
                && <span className="crumb-slash" aria-hidden="true">/</span>}
            </span>)}
          </nav>
          <Notifications email={user?.email} ready={!profile.pending} />
        </header>
        <main className="dashboard-content"><Outlet context={{ analysis, crumbs }} /></main>
      </div>
    </div>
  </profileContext.Provider>;
}

export function NotFound() {
  return <main className="public-container public-main">
    <EmptyState title="Страница не найдена" action={<Button to="/">На главную</Button>}>Проверьте адрес страницы.</EmptyState>
  </main>;
}

export function NumericRoute({ children }) {
  const { id } = useParams();
  return numericId.test(id) ? cloneElement(children, { key: id }) : <Navigate to="/projects" replace />;
}
