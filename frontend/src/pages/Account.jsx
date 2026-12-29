import { useEffect, useId, useRef, useState } from 'react';
import { api, number } from '../api/reviews.js';
import { useProfile } from '../components/layout.jsx';
import { ProfilePhoto } from '../components/ProfilePhoto.jsx';
import { Button, EmptyState, ErrorState, Field, Icon, IconTile, Loading, PageHeading } from '../components/ui.jsx';
import { useAction } from '../hooks/useAction.js';
import './profile.css';

const nameMaxLength = 255;

function splitName(value) {
  const [first = '', ...rest] = (value ?? '').trim().split(/\s+/u);
  return { first, last: rest.join(' ') };
}

function fullName({ first, last }) {
  return [first.trim(), last.trim()].filter(Boolean).join(' ');
}

function PanelTitle({ id, icon, children }) {
  return <header className="profile-panel-title">
    <IconTile name={icon} size={18} /><h2 id={id}>{children}</h2>
  </header>;
}

function PersonalData({ user, pending, saving, error, onClear, onSave }) {
  const [draft, setDraft] = useState(null);
  const [validation, setValidation] = useState('');
  const [saved, setSaved] = useState(false);
  const firstInput = useRef(null);
  const editButton = useRef(null);
  const titleId = useId();
  const editing = draft !== null;
  const names = draft ?? splitName(user.name);
  const nameError = validation || error?.fields?.name;

  useEffect(() => {
    if (editing) firstInput.current?.focus();
  }, [editing]);

  function finishEditing() {
    setDraft(null);
    requestAnimationFrame(() => editButton.current?.focus());
  }

  function change(part, value) {
    setDraft(previous => ({ ...previous, [part]: value }));
    setValidation('');
    onClear();
  }

  function submit(event) {
    event.preventDefault();
    if (!editing || pending) return;
    const name = fullName(names);
    if (!names.first.trim() || name.length > nameMaxLength) {
      onClear();
      setValidation(names.first.trim() ? 'Имя и фамилия вместе должны содержать не больше 255 символов.' : 'Введите имя.');
      firstInput.current?.focus();
      return;
    }
    if (name === fullName(splitName(user.name))) {
      finishEditing();
      return;
    }
    onSave(name, () => {
      setSaved(true);
      finishEditing();
    });
  }

  return <section className="card profile-panel" aria-labelledby={titleId}>
    <PanelTitle id={titleId} icon="user">Личные данные</PanelTitle>
    <form className="profile-personal-form" onSubmit={submit} noValidate>
      <div className="profile-fields">
        <Field label="Имя" name="givenName" ref={firstInput} autoComplete="given-name" maxLength={nameMaxLength}
          aria-required={editing || undefined} readOnly={!editing} disabled={saving} value={names.first} error={nameError}
          onChange={event => change('first', event.target.value)} />
        <Field label="Фамилия" name="familyName" autoComplete="family-name" maxLength={nameMaxLength}
          readOnly={!editing} disabled={saving} value={names.last} onChange={event => change('last', event.target.value)} />
        <div className="profile-email">
          <Field label="Электронная почта" name="email" type="email" value={user.email ?? ''} readOnly />
          <Icon name="lock" size={16} />
        </div>
      </div>
      {error && !nameError && <ErrorState error={error} inline />}
      <div className="profile-panel-actions">
        <span className="profile-saved small" role="status">{saved && <><Icon name="check" size={15} />Сохранено</>}</span>
        {editing ? <>
          <Button disabled={pending} onClick={() => {
            setValidation('');
            onClear();
            finishEditing();
          }}>Отмена</Button>
          <Button type="submit" variant="primary" disabled={pending} busy={saving}>
            <Icon name="check" size={16} />Сохранить
          </Button>
        </> : <Button ref={editButton} disabled={pending} onClick={() => {
          onClear();
          setSaved(false);
          setDraft(splitName(user.name));
        }}><Icon name="edit" size={16} />Редактировать</Button>}
      </div>
    </form>
  </section>;
}

function AnalysisLimit({ count, limit }) {
  const titleId = useId();
  const used = Math.max(0, count ?? 0);
  const total = Math.max(0, limit ?? 0);
  const remaining = Math.max(0, total - used);
  const slice = 360 / (Math.min(total, 100) || 20);
  const arc = total ? Math.min(1, used / total) * 360 : 0;

  return <section className="card profile-panel profile-quota" aria-labelledby={titleId}>
    <PanelTitle id={titleId} icon="graph">Анализов в месяц</PanelTitle>
    <div className="profile-quota-metrics">
      <div className="profile-quota-chart" style={{ '--quota-step': `${slice}deg`, '--quota-arc': `${arc}deg` }}
        role="img" aria-label={`Использовано ${number.format(used)} из ${number.format(total)} анализов`}>
        <strong aria-hidden="true">{number.format(used)}</strong><span aria-hidden="true">из {number.format(total)}</span>
      </div>
      <dl className="profile-quota-legend">
        <div><dt>Использовано</dt><dd>{number.format(used)}</dd></div>
        <div><dt>Осталось</dt><dd>{number.format(remaining)}</dd></div>
      </dl>
    </div>
    <div className="profile-panel-actions">
      <Button to="/history"><Icon name="time" size={16} />История анализов</Button>
    </div>
  </section>;
}

function ProfileContent({ profile }) {
  const { data: user, avatar, setData } = profile;
  const action = useAction();
  const [operation, setOperation] = useState('');
  const [photoStatus, setPhotoStatus] = useState('');

  function update(kind, request, onSuccess) {
    if (action.pending) return;
    setOperation(kind);
    void action.run(request, updated => {
      setData(updated);
      if (kind === 'upload') setPhotoStatus('Фото профиля сохранено.');
      if (kind === 'delete') setPhotoStatus('Фото профиля удалено.');
      onSuccess?.();
    });
  }

  return <div className="profile-layout">
    <section className="profile-cover card" aria-label="Учётная запись">
      <ProfilePhoto user={user} avatar={avatar} pending={action.pending} operation={operation}
        error={action.error} onClear={action.clear}
        onUpload={(file, complete) => update('upload', () => api.uploadAvatar(file), complete)}
        onDelete={() => update('delete', api.deleteAvatar)} />
      <div className="profile-identity">
        <h2>{user.name || 'Имя не указано'}</h2>
        {user.email && <p>{user.email}</p>}
      </div>
      {user.tier && <div className="profile-tier">
        <span className="profile-tier-label">Текущий тариф</span>
        <span className="profile-tier-badge">{user.tier}</span>
      </div>}
    </section>
    <div className="profile-live-status" role="status">{photoStatus}</div>
    {operation === 'delete' && action.error && <ErrorState error={action.error} inline />}
    {avatar?.error && <ErrorState error={{ message: 'Не удалось загрузить фото профиля.' }} inline />}
    <div className="profile-grid">
      <PersonalData user={user} pending={action.pending} saving={action.pending && operation === 'name'}
        error={operation === 'name' ? action.error : null} onClear={action.clear}
        onSave={(name, complete) => update('name', () => api.updateName(name), complete)} />
      <AnalysisLimit count={user.monthlyAnalysisCount} limit={user.monthlyAnalysisLimit} />
    </div>
  </div>;
}

export function Profile() {
  const profile = useProfile();
  return <div className="profile-page">
    <PageHeading title="Профиль" />
    {profile.pending && !profile.data ? <Loading className="loading--page" />
      : profile.error ? <ErrorState error={profile.error} retry={profile.reload} />
      : profile.data ? <ProfileContent profile={profile} />
      : <EmptyState icon="user" title="Данные профиля отсутствуют" />}
  </div>;
}

export function Settings() {
  return <div className="management-page">
    <PageHeading title="Настройки" />
    <div className="notice settings-notice"><Icon name="lock" size={19} />Изменение настроек аккаунта пока недоступно.</div>
  </div>;
}
