import { useCallback, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, formatDate, httpUrl, isActive, marketplaceNames, number } from '../api/reviews.js';
import { analysisDestination, analysisTitle } from '../analysisNavigation.js';
import { analysisStatus } from '../analysisStatus.js';
import { useResource } from '../hooks/useResource.js';
import { useStartAnalysis } from '../hooks/useStartAnalysis.js';
import { BackLink, Button, EmptyState, ErrorState, Icon, Loading, MarketplaceBadge, ProductImage, ProductMeta, Rating, StatusBadge } from '../components/ui.jsx';
import { DeleteProject, ProjectForm } from '../components/ProjectForms.jsx';
import { useDashboardReload } from '../components/DashboardEvents.jsx';

const reviewPlural = new Intl.PluralRules('ru-RU');
const reviewForms = { one: 'отзыв', few: 'отзыва', many: 'отзывов', other: 'отзывов' };

export function Project() {
  const { id } = useParams();
  const navigate = useNavigate();
  const loadProject = useCallback(signal => api.project(id, signal), [id]);
  const loadRuns = useCallback(signal => api.analyses(id, { page: 0, sortDirection: 'DESC' }, signal), [id]);
  const project = useResource(loadProject);
  const runs = useResource(loadRuns, { keepDataOnReload: true });
  useDashboardReload('analysis-changed', runs.reload, { projectId: id });
  const action = useStartAnalysis(id, runs.reload);
  const [dialog, setDialog] = useState('');
  const current = project.data;
  const latest = runs.data?.items.find(run => isActive(run.status)) ?? runs.data?.items[0];
  const running = isActive(latest?.status);
  const productUrl = httpUrl(current?.marketplaceUrl);

  if (project.pending) return <Loading className="loading--page" />;
  return <>
    <BackLink to="/projects">Мои товары</BackLink>
    {project.error ? <ErrorState error={project.error} retry={project.reload} /> : current && <>
      <section className="card project-overview">
        <ProductImage product={current} mode="detail" />
        <div className="project-title">
          <MarketplaceBadge marketplace={current.marketplace} />
          <h1>{current.productName}</h1>
          <div className="project-meta"><ProductMeta product={current} />
            {productUrl && <Button href={productUrl} target="_blank" rel="noreferrer">На {marketplaceNames[current.marketplace] ?? 'маркетплейс'} <Icon name="up" /></Button>}
          </div>
        </div>
        <Button className="icon-button project-edit" aria-label="Изменить товар" title="Изменить товар" onClick={() => setDialog('edit')}><Icon name="edit" /></Button>
      </section>
      <section className="project-analysis">
        <div className="section-heading">
          <h2>Последний анализ</h2>
          <div className="actions">
            <Button to={`/history?project=${id}`}><Icon name="time" />История анализов</Button>
            <Button variant="primary" className="analysis-launch" busy={action.pending} disabled={runs.pending || running}
              onClick={action.start}>
              <Icon name="graph" />{running ? 'Анализ выполняется' : 'Запустить анализ'}
            </Button>
          </div>
        </div>
        {action.error && <ErrorState error={action.error} inline />}
        {runs.error && <ErrorState error={runs.error} retry={runs.reload} />}
        {runs.pending && !runs.data && <Loading />}
        {latest ? <LastAnalysis analysis={latest} /> : !runs.pending && !runs.error &&
          <EmptyState icon="graph" title="Анализов пока нет" compact>Запустите первый анализ, чтобы увидеть статистику и выводы по отзывам.</EmptyState>}
      </section>
      {dialog === 'edit' && <ProjectForm project={current} onClose={() => setDialog('')} onDelete={() => setDialog('delete')}
        onSaved={() => { setDialog(''); project.reload(); }} />}
      {dialog === 'delete' && <DeleteProject project={current} onClose={() => setDialog('edit')} onDeleted={() => navigate('/projects', { replace: true })} />}
    </>}
  </>;
}

function LastAnalysis({ analysis }) {
  const { id, status, createdAt, startedAt, finishedAt, summary, totalReviews, averageRating } = analysis;
  const complete = status === 'COMPLETED';
  const description = complete ? summary : analysisStatus(analysis).summary;
  const [timeLabel, time] = finishedAt ? ['Завершён', finishedAt]
    : startedAt ? ['Обработка начата', startedAt] : ['Создан', createdAt];

  return <article className="card latest-analysis">
    <div className="latest-title"><h3>{analysisTitle(analysis)}</h3><span aria-live="polite"><StatusBadge status={status} /></span></div>
    {time && <p className="latest-time">{timeLabel} {formatDate(time, true)}</p>}
    {description && <p className="latest-description">{description}</p>}
    <div className="latest-footer">
      {complete && <div>
        <strong>{number.format(totalReviews)} {reviewForms[reviewPlural.select(totalReviews)]}</strong>
        <Rating value={averageRating} />
      </div>}
      <Button {...analysisDestination(id)}>Подробности анализа<Icon name="arrows" /></Button>
    </div>
  </article>;
}
