import Keycloak from 'keycloak-js';
import { useSyncExternalStore } from 'react';

const keycloak = new Keycloak({
  url: import.meta.env.VITE_KEYCLOAK_URL || 'http://localhost:8180',
  realm: import.meta.env.VITE_KEYCLOAK_REALM || 'reviewsanalyzer',
  clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID || 'reviews-analyzer-web',
});

const base = import.meta.env.BASE_URL;
const listeners = new Set();
const sessionMarker = 'reviews-analyzer:session';
let snapshot = { authenticated: false, error: '' };

function rememberSession(authenticated) {
  try {
    if (authenticated) sessionStorage.setItem(sessionMarker, '1');
    else sessionStorage.removeItem(sessionMarker);
  } catch {
    // The adapter still works when browser storage is restricted.
  }
}

function restoreSession() {
  try {
    const pathname = '/' + location.pathname.slice(base.length);
    return location.pathname.startsWith(base)
        && sessionStorage.getItem(sessionMarker) === '1'
        && /^\/(projects|analyses|history|profile|settings)(\/|$)/.test(pathname);
  } catch {
    return false;
  }
}

function publish(authenticated, error = '') {
  rememberSession(authenticated);
  snapshot = { authenticated, error };
  for (const listener of listeners) listener();
}

keycloak.onAuthLogout = () => publish(false);

export async function initializeAuth() {
  const options = { pkceMethod: 'S256', responseMode: 'query', checkLoginIframe: false };
  if (restoreSession()) options.onLoad = 'check-sso';

  try {
    const authenticated = await keycloak.init(options);
    if (authenticated) publish(true);
    else if (options.onLoad) publish(false);
  } catch {
    publish(false, 'Не удалось подключиться к Keycloak. Повторите вход.');
  }
}

export function useAuth() {
  return useSyncExternalStore(subscribe, () => snapshot);
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export async function signIn(path = '/projects') {
  const redirectUri = new URL(base + path.replace(/^\//, ''), location.origin);
  await keycloak.login({ redirectUri: redirectUri.href });
}

export async function signOut() {
  rememberSession(false);
  await keycloak.logout({ redirectUri: new URL(base, location.origin).href });
}

export async function getAccessToken() {
  if (!keycloak.authenticated) return null;
  await keycloak.updateToken(30);
  return keycloak.token ?? null;
}

export function expireSession() {
  keycloak.clearToken();
  publish(false, 'Сессия истекла. Войдите снова.');
}