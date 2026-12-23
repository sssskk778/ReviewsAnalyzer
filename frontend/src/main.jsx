import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import '@fontsource-variable/inter';
import './styles.css';
import { initializeAuth } from './api/auth.js';
import { DashboardLayout, NotFound, NumericRoute, PublicLayout, RequireAuth } from './components/layout.jsx';
import { Loading } from './components/ui.jsx';
import { Contact, Home, Pricing } from './pages/PublicPages.jsx';
import { Projects } from './pages/Projects.jsx';
import { Project } from './pages/Project.jsx';
import { Analysis } from './pages/Analysis.jsx';
import { History } from './pages/History.jsx';
import { Profile, Settings } from './pages/Account.jsx';

function RouteFrame({ children }) {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return children;
}

const item = (path, title, element, crumbs = () => [[title]]) => ({
  path, element: <RouteFrame>{element}</RouteFrame>, handle: { crumbs },
});

const root = createRoot(document.getElementById('root'));
root.render(<Loading className="loading--viewport" />);
await initializeAuth();

const router = createBrowserRouter([
  { element: <PublicLayout />, children: [
    item('/', 'Главная', <Home />),
    item('/pricing', 'Тарифы', <Pricing />),
    item('/contacts', 'Контакты', <Contact />),
    item('*', 'Страница не найдена', <NotFound />),
  ] },
  { element: <RequireAuth />, children: [{ element: <DashboardLayout />, children: [
    item('/projects', 'Мои товары', <Projects />),
    item('/projects/:id', 'Карточка товара', <NumericRoute><Project /></NumericRoute>,
      () => [['Мои товары', '/projects'], ['Карточка товара']]),
    { ...item('/analyses/:id', 'Анализ', <NumericRoute><Analysis /></NumericRoute>), handle: { analysis: true } },
    item('/history', 'История анализов', <History />),
    item('/profile', 'Профиль', <Profile />),
    item('/settings', 'Настройки', <Settings />),
  ] }] },
], { basename: import.meta.env.BASE_URL });

root.render(<RouterProvider router={router} />);
