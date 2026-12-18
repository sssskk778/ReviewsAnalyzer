import { useProfile } from '../components/layout.jsx';
import { Button, EmptyState, ErrorState, Icon, Loading, PageHeading } from '../components/ui.jsx';

export function Profile() {
  const profile = useProfile();
  const user = profile.data;
  return <div className="management-page">
    <PageHeading title="Профиль" />
    {profile.pending ? <Loading className="loading--page" />
      : profile.error ? <ErrorState error={profile.error} retry={profile.reload} />
      : user ? <div className="profile-grid">
        <section className="card profile-card" aria-label="Учётная запись">
          <span className="avatar avatar--large" aria-hidden="true">{(user.name || user.email || '?').slice(0, 1).toUpperCase()}</span>
          <h2>{user.name || 'Имя не указано'}</h2>
          {user.email && <p>{user.email}</p>}
          {user.tier && <span className="tier-badge">{user.tier}</span>}
        </section>
        <section className="profile-limit">
          <h2>Анализов в месяц</h2>
          <p>Использовано {user.monthlyAnalysisCount} из {user.monthlyAnalysisLimit} анализов</p>
          <Button to="/history"><Icon name="time" />История анализов</Button>
        </section>
      </div> : <EmptyState icon="user" title="Данные профиля отсутствуют" />}
  </div>;
}

export function Settings() {
  return <div className="management-page">
    <PageHeading title="Настройки" />
    <div className="notice settings-notice"><Icon name="lock" size={19} />Изменение настроек аккаунта пока недоступно.</div>
  </div>;
}
