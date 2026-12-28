import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { article, httpUrl, marketplaceNames, number, statusNames } from '../api/reviews.js';

const asset = name => `${import.meta.env.BASE_URL}design/${name}.svg`;

export function Icon({ name, size = 18, className = '' }) {
  return <span aria-hidden="true" className={`icon ${className}`} style={{ width: size, height: size, maskImage: `url("${asset(name)}")` }} />;
}

export function Button({ to, href, variant = 'secondary', className = '', busy = false, children, ...props }) {
  const styling = `button button--${variant} ${className}`;
  if (to) return <Link to={to} className={styling} {...props}>{children}</Link>;
  if (href) return <a href={href} className={styling} {...props}>{children}</a>;
  return <button type="button" className={busy ? `${styling} button--busy` : styling}
    {...props} aria-busy={busy || undefined} aria-label={busy ? props['aria-label'] || 'Загрузка' : props['aria-label']}
    disabled={busy || props.disabled}>
    {busy ? <><span className="button-content">{children}</span><Spinner /></> : children}
  </button>;
}

export function Brand() {
  return <Link to="/" className="brand" aria-label="AI Review Analyzer">
    <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
    <span>AI Review Analyzer</span>
  </Link>;
}

export function IconTile({ name, size = 20 }) {
  return <span className="icon-tile"><Icon name={name} size={size} /></span>;
}

export function PageHeading({ title, children, actions, className = '' }) {
  return <div className={`page-heading ${className}`}>
    <div><h1>{title}</h1>{children && <p>{children}</p>}</div>
    {actions}
  </div>;
}

export function ErrorState({ error, retry, inline = false }) {
  return <div className={`notice notice--error ${inline ? '' : 'notice--panel'}`} role="alert">
    <span>{error?.message || 'Не удалось выполнить запрос.'}</span>
    {retry && <Button onClick={retry}>Повторить</Button>}
  </div>;
}

function Spinner() {
  return <span className="spinner" aria-hidden="true" />;
}

export function Loading({ className = '' }) {
  return <div className={`loading ${className}`} role="status" aria-label="Загрузка"><Spinner /></div>;
}

export function EmptyState({ icon = 'box', title, children, action, compact = false }) {
  return <section className={`card empty-state ${compact ? 'empty-state--compact' : ''}`}>
    <IconTile name={icon} />
    <div><h2>{title}</h2>{children && <p>{children}</p>}{action}</div>
  </section>;
}

export function Field({ label, name, error, multiline, className = '', ...props }) {
  const id = useId();
  const Control = multiline ? 'textarea' : 'input';
  return <div className={`field ${className}`}>
    <label htmlFor={id}>{label}{props.required && <span aria-hidden="true"> *</span>}</label>
    <Control
      id={id} name={name} aria-invalid={error ? true : undefined}
      aria-describedby={error ? `${id}-error` : undefined} {...props}
    />
    {error && <span className="field-error" id={`${id}-error`}>{[].concat(error).join(' ')}</span>}
  </div>;
}

export function Modal({ title, description, onClose, blocked = false, compact = false, className = '', children }) {
  const ref = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = ref.current;
    const previouslyFocused = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) previouslyFocused.focus();
    };
  }, []);

  return <dialog
    ref={ref} className={`modal ${compact ? 'modal--compact' : ''} ${className}`}
    aria-labelledby={titleId} aria-describedby={description ? descriptionId : undefined}
    onCancel={event => { event.preventDefault(); if (!blocked) onClose(); }}
    onClick={event => {
      if (event.target !== event.currentTarget || blocked) return;
      const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) onClose();
    }}
  >
    <Button className="modal-close icon-button" aria-label="Закрыть" onClick={onClose} disabled={blocked}>
      <Icon name="close" />
    </Button>
    <h2 id={titleId}>{title}</h2>
    {description && <p id={descriptionId} className="modal-description">{description}</p>}
    {children}
  </dialog>;
}

export function BackLink({ to, children }) {
  return <Link to={to} className="back-link"><Icon name="back" size={17} />{children}</Link>;
}

export function StatusBadge({ status }) {
  return <span className={`status status--${status?.toLowerCase()}`}>{statusNames[status] || status || '—'}</span>;
}

export function MarketplaceBadge({ marketplace }) {
  return marketplace && <span className="marketplace">{marketplaceNames[marketplace] ?? marketplace}</span>;
}

export function ProductImage({ product, mode = 'cover', badge = false }) {
  const url = httpUrl(product.imageUrl);
  const [failedUrl, setFailedUrl] = useState(null);
  return <div className={`product-image product-image--${mode}`}>
    {url && url !== failedUrl
      ? <img src={url} alt="" loading={mode === 'cover' ? 'lazy' : 'eager'} referrerPolicy="no-referrer" onError={() => setFailedUrl(url)} />
      : <Icon name="box" size={{ cover: 66, small: 28, detail: 52 }[mode]} />}
    {badge && <MarketplaceBadge marketplace={product.marketplace} />}
  </div>;
}

export function ProductMeta({ product }) {
  const value = article(product);
  return value && <span className="muted">Артикул {value}</span>;
}

export function Rating({ value, includingScale = false }) {
  return <span className="rating"><Icon name="star" size={20} />{number.format(value)}{includingScale && ' / 5'}</span>;
}

export function SearchControls({ state, placeholder, filterName, filterLabel, options }) {
  return <div className="search-controls">
    <label className="search-control">
      <Icon name="search" />
      <input type="search" aria-label={placeholder} placeholder={placeholder} maxLength={255} value={state.query} onChange={event => state.change('q', event.target.value)} />
    </label>
    <label className="select-control">
      <select aria-label="Сортировка" value={state.sortDirection} onChange={event => state.change('sort', event.target.value === 'DESC' ? '' : 'ASC')}>
        <option value="DESC">Сначала новые</option><option value="ASC">Сначала старые</option>
      </select>
    </label>
    <label className="select-control">
      <select aria-label={filterLabel} value={state.filter} onChange={event => state.change(filterName, event.target.value)}>
        {options.map(([value, name]) => <option value={value} key={value}>{name}</option>)}
      </select>
    </label>
  </div>;
}

export function Pagination({ page, total, onChange }) {
  if (total < 2) return null;
  const start = Math.max(0, Math.min(page - 1, total - 3));
  const pages = Array.from({ length: Math.min(3, total) }, (_, index) => start + index);
  return <nav className="pagination" aria-label="Страницы">
    <Button aria-label="Предыдущая страница" onClick={() => onChange(page - 1)} disabled={page === 0}>‹</Button>
    {pages.map(value => <Button key={value} variant={value === page ? 'primary' : 'secondary'} aria-current={value === page ? 'page' : undefined} aria-label={`Страница ${value + 1}`} onClick={() => onChange(value)}>{value + 1}</Button>)}
    <Button aria-label="Следующая страница" onClick={() => onChange(page + 1)} disabled={page >= total - 1}>›</Button>
  </nav>;
}

export function Sentiment({ analysis }) {
  const { positiveReviews: positive, neutralReviews: neutral, negativeReviews: negative, totalReviews: total } = analysis;
  const count = positive + neutral + negative;
  const first = count ? 100 * positive / count : 0;
  const second = count ? 100 * (positive + neutral) / count : 0;
  const colors = count ? `var(--accent) 0 ${first}%, var(--neutral) ${first}% ${second}%, var(--negative) ${second}% 100%` : 'var(--border) 0 100%';
  return <div className="sentiment">
    <div className="donut" style={{ backgroundImage: `conic-gradient(${colors})` }}><div><strong>{number.format(total)}</strong><span>отзывов</span></div></div>
    <dl className="sentiment-legend">
      {[['positive', 'Положительные', positive], ['neutral', 'Нейтральные', neutral], ['negative', 'Отрицательные', negative]].map(([tone, label, value]) => <div key={tone}>
        <dt><i className={`tone tone--${tone}`} />{label}</dt><dd>{number.format(value)}</dd>
      </div>)}
    </dl>
  </div>;
}
