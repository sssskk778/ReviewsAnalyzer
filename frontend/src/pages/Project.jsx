import { useCallback, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, formatDate, httpUrl, isActive, marketplaceNames } from '../api/reviews.js';
import { useResource } from '../hooks/useResource.js';
import { useStartAnalysis } from '../hooks/useStartAnalysis.js';
import { BackLink, Button, EmptyState, ErrorState, Icon, Loading, MarketplaceBadge, ProductImage, ProductMeta, Rating, StatusBadge } from '../components/ui.jsx';
import { DeleteProject, ProjectForm } from '../components/ProjectForms.jsx';

const keepPolling = page => !!page?.items.some(run => isActive(run.status));

export function Project() {
  const { id } = useParams();
  const navigate = useNavigate();
  const loadProject = useCallback(signal => api.project(id, signal), [id]);
  const loadRuns = useCallback(signal => api.analyses(id, { page: 0, sortDirection: 'DESC' }, signal), [id]);
  const project = useResource(loadProject);
  const runs = useResource(loadRuns, { pollWhen: keepPolling });
  const action = useStartAnalysis(id, runs.reload);
  const [dialog, setDialog] = useState('');
  const current = project.data;
  const latest = runs.data?.items.find(run => isActive(run.status)) ?? runs.data?.items[0];
  const running = isActive(latest?.status);
  const productUrl = httpUrl(current?.marketplaceUrl);

  return <>
    <BackLink to="/projects">Мои товары</BackLink>
    {project.pending ? <Loading label="Загружаем товар…" /> : project.error ? <ErrorState error={project.error} retry={project.reload} /> : current && <>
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
            <Button variant="primary" disabled={action.pending || runs.pending || running}
              onClick={action.start}>
              <Icon name="graph" />{action.pending ? 'Запускаем…' : running ? 'Анализ выполняется' : 'Запустить анализ'}
            </Button>
          </div>
        </div>
        {action.error && <ErrorState error={action.error} inline />}
        {runs.error && <ErrorState error={runs.error} retry={runs.reload} />}
        {runs.pending && <Loading label="Загружаем последний анализ…" />}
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
  const { id, status, finishedAt, summary, totalReviews, averageRating, errorMessage } = analysis;
  return <article className="card latest-analysis">
    <div className="latest-title"><h3>Анализ №{id}</h3><StatusBadge status={status} /></div>
    {finishedAt && <p className="muted small">Завершён {formatDate(finishedAt, true)}</p>}
    {summary && <p>{summary}</p>}
    {isActive(status) && <p role="status">{status === 'PENDING' ? 'Анализ поставлен в очередь.' : 'Сервис обрабатывает отзывы.'}</p>}
    {status === 'FAILED' && <ErrorState error={{ message: errorMessage || 'Анализ не завершился.' }} inline />}
    {status === 'NO_DATA' && <p>{errorMessage || 'Для этого товара не найдено отзывов.'}</p>}
    <div className="latest-footer">
      <div>{status === 'COMPLETED' && <>
        <strong>Отзывов: {totalReviews}</strong><Rating value={averageRating} />
      </>}</div>
      <Button to={`/analyses/${id}`}><Icon name="report" />Подробный анализ<Icon name="arrows" /></Button>
    </div>
  </article>;
}
