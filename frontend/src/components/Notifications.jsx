import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../api/reviews.js';
import { useAction } from '../hooks/useAction.js';
import { useResource } from '../hooks/useResource.js';
import { Button, ErrorState, Icon, Loading } from './ui.jsx';
import { useDashboardReload } from './DashboardEvents.jsx';

const relativeTime = new Intl.RelativeTimeFormat('ru', { numeric: 'always' });
const emptyList = [];
const notificationKey = ({ id, createdAt }) => `${id}:${createdAt}`;

function formatTime(createdAt) {
  if (!createdAt) return '—';
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(createdAt).getTime()) / 60_000));
  if (!Number.isFinite(minutes)) return '—';
  if (minutes === 0) return 'только что';
  if (minutes < 60) return relativeTime.format(-minutes, 'minute');
  if (minutes < 1440) return relativeTime.format(-Math.floor(minutes / 60), 'hour');
  return relativeTime.format(-Math.floor(minutes / 1440), 'day');
}

function readLocalHistory(key) {
  if (!key) return emptyList;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return Array.isArray(saved) ? saved : emptyList;
  } catch {
    return emptyList;
  }
}

function notificationTitle({ title, message }) {
  const match = title?.trim().match(/^([АA]нализ|Ошибка анализа)\s*№\s*(\d+)$/u);
  if (!match) return title || 'Уведомление';

  const [, type, number] = match;
  if (type === 'Ошибка анализа') return `Ошибка анализа №${number}`;

  const label = `Анализ №${number}`;
  if (message?.startsWith('Начался анализ отзывов')) return `${label} запущен`;
  if (message?.trim().endsWith(' успешно завершён.')) return `${label} завершён`;
  return label;
}

export function Notifications({ email, ready }) {
  const storageKey = email ? `reviews-analyzer:read-notifications:${email}` : '';
  const savedHere = useMemo(() => readLocalHistory(storageKey), [storageKey]);
  const [localReads, setLocalReads] = useState(null);
  const readHere = localReads?.storageKey === storageKey ? localReads.keys : savedHere;
  const [hidden, setHidden] = useState(emptyList);
  const [open, setOpen] = useState(false);
  const [readingAll, setReadingAll] = useState(false);
  const root = useRef(null);
  const bell = useRef(null);
  const id = useId();
  const { key: locationKey } = useLocation();
  const { data, error, pending, reload } = useResource(ready ? api.notifications : null, { keepDataOnReload: true });
  useDashboardReload('notifications-changed', reload, { enabled: ready });
  const { run, pending: saving, error: saveError, clear } = useAction();
  const all = data ?? emptyList;
  const dismissed = new Set([...readHere, ...hidden]);
  const items = all.filter(item => !dismissed.has(notificationKey(item)));

  useEffect(() => { setOpen(false); }, [locationKey]);

  useEffect(() => {
    if (!open) return;
    function dismiss(event) {
      if (!root.current?.contains(event.target)) setOpen(false);
    }
    function closeOnEscape(event) {
      if (event.key !== 'Escape') return;
      setOpen(false);
      bell.current?.focus();
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  useEffect(() => {
    if (!data || pending || saving || error) return;
    const serverKeys = new Set(data.map(notificationKey));
    setHidden(previous => {
      const remaining = previous.filter(key => serverKeys.has(key));
      return remaining.length === previous.length ? previous : remaining;
    });
  }, [data, pending, saving, error]);

  function rememberInBrowser(keys) {
    setLocalReads({ storageKey, keys });
    if (!storageKey) return;
    try { localStorage.setItem(storageKey, JSON.stringify(keys)); } catch {
      // The current session can still keep track of read notifications.
    }
  }

  function toggle() {
    if (!open) {
      clear();
      if (!pending) reload();
    }
    setOpen(!open);
  }

  function markRead(item) {
    void run(async () => {
      const keys = item ? [notificationKey(item)] : all.map(notificationKey);
      setReadingAll(!item);
      setHidden(previous => [...previous, ...keys]);
      try {
        if (item) await api.readNotification(item.id);
        else {
          await api.readAllNotifications();
          rememberInBrowser([]);
        }
      } catch (error) {
        // The current API can reject a read request with 500. Keep that mark in this browser.
        const saveLocally = error.status === 500;
        if (saveLocally) rememberInBrowser([...new Set([...readHere, ...keys])]);
        setHidden(previous => previous.filter(key => !keys.includes(key)));
        if (!saveLocally) throw error;
      } finally {
        setReadingAll(false);
        reload();
      }
    });
  }

  return <div className="notifications" ref={root}>
    <button ref={bell} type="button" className="notification-bell" onClick={toggle}
      aria-label={items.length ? `Уведомления, непрочитанных: ${items.length}` : 'Уведомления'}
      aria-expanded={open} aria-controls={open ? id : undefined}>
      <Icon name="bell" size={18} />
      {items.length > 0 && <span className="notification-count" aria-hidden="true">{items.length}</span>}
    </button>
    {open && <section id={id} className="notification-panel" aria-labelledby={`${id}-heading`}>
      <header className="notification-heading">
        <h2 id={`${id}-heading`}>Уведомления</h2>
        {(items.length > 0 || readingAll) && <Button className="notification-read-all"
          disabled={saving} busy={readingAll} onClick={() => markRead()}>Прочитать все</Button>}
      </header>
      <div className="notification-body">
        {(error || saveError) && <ErrorState error={saveError || error} retry={error ? reload : undefined} inline />}
        {pending && !data ? <Loading /> : items.length > 0 ? <ul className="notification-list">
          {items.map(item => <li className="notification-item" key={notificationKey(item)}>
            <h3>{notificationTitle(item)}</h3>
            <p>{item.message}</p>
            <div className="notification-item-footer">
              <time dateTime={item.createdAt}>{formatTime(item.createdAt)}</time>
              <button type="button" disabled={saving} onClick={() => markRead(item)}
                aria-label={`Прочитано: ${notificationTitle(item)}`}><Icon name="check" size={12} />Прочитано</button>
            </div>
          </li>)}
        </ul> : !error && !saveError && <div className="notification-empty">
          <span><Icon name="bell" size={18} /></span>
          <p>Нет новых уведомлений</p>
        </div>}
      </div>
    </section>}
  </div>;
}
