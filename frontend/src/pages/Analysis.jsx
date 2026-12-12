import { useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, formatDate, isActive, number } from '../api/reviews.js';
import { useResource } from '../hooks/useResource.js';
import { BackLink, Button, EmptyState, ErrorState, Icon, IconTile, Loading, PageHeading, Sentiment, StatusBadge } from '../components/ui.jsx';

const keepPolling = analysis => isActive(analysis?.status);

export function Analysis() {
  const { id } = useParams();
  const loadAnalysis = useCallback(signal => api.analysis(id, signal), [id]);
  const resource = useResource(loadAnalysis, { pollWhen: keepPolling });
  const analysis = resource.data;
  return <>
    <BackLink to={analysis ? `/projects/${analysis.projectId}` : '/projects'}>{analysis ? 'Карточка товара' : 'Мои товары'}</BackLink>
    {resource.error && <ErrorState error={resource.error} retry={resource.reload} />}
    {resource.pending && <Loading label="Загружаем анализ…" />}
    {analysis && <AnalysisContent analysis={analysis} />}
  </>;
}

function AnalysisContent({ analysis }) {
  const { projectId, id, status } = analysis;
  const loadProject = useCallback(signal => api.project(projectId, signal), [projectId]);
  const project = useResource(loadProject);
  return <div className="analysis-page">
    <PageHeading className="page-heading--detail" title={`Анализ №${id}`}
      actions={<Button to={`/history?project=${projectId}`}><Icon name="time" />История анализов</Button>}>
      <Link to={`/projects/${projectId}`}>{project.data?.productName || 'Карточка товара'}</Link>
    </PageHeading>
    {project.error && <ErrorState error={project.error} retry={project.reload} inline />}
    {status === 'COMPLETED'
      ? <AnalysisReport analysis={analysis} />
      : <AnalysisProgress analysis={analysis} />}
  </div>;
}

function TimeCard({ analysis }) {
  return <dl className="card time-card">
    <div><dt>создан</dt><dd>{formatDate(analysis.createdAt, true)}</dd></div>
    <div><dt>в обработке</dt><dd>{formatDate(analysis.startedAt, true, true)}</dd></div>
    <div><dt>завершён</dt><dd>{formatDate(analysis.finishedAt, true, true)}</dd></div>
  </dl>;
}

function AnalysisProgress({ analysis }) {
  const { status, errorMessage, projectId } = analysis;
  return <>
    <section className="card progress-card" aria-live="polite">
      <div className="latest-title"><IconTile name={status === 'FAILED' ? 'report' : 'time'} /><StatusBadge status={status} /></div>
      {status === 'PENDING' && <p>Анализ поставлен в очередь. Статус обновляется автоматически.</p>}
      {status === 'PROCESSING' && <p>Сервис обрабатывает отзывы. Результат появится на этой странице.</p>}
      {status === 'FAILED' && <ErrorState error={{ message: errorMessage || 'Не удалось обработать отзывы.' }} inline />}
      {status === 'NO_DATA' && <p>{errorMessage || 'Для этого товара не найдено отзывов.'}</p>}
      {!isActive(status) && <Button to={`/projects/${projectId}`}>К карточке товара<Icon name="arrows" /></Button>}
    </section>
    <TimeCard analysis={analysis} />
  </>;
}

function AnalysisReport({ analysis }) {
  return <>
    <div className="analysis-stats">
      <div className="card metric"><span>всего отзывов</span><strong>{number.format(analysis.totalReviews)}</strong><Icon name="chat" size={22} /></div>
      <div className="card metric metric--rating"><span>средняя оценка</span><strong>{number.format(analysis.averageRating)} / 5</strong><Icon name="star" size={22} /></div>
      <TimeCard analysis={analysis} />
    </div>
    <div className="analysis-panels">
      <section className="card report-panel">
        <h2><IconTile name="graph" size={17} />Тональность отзывов</h2>
        <Sentiment analysis={analysis} />
      </section>
      <section className="card report-panel">
        <h2><IconTile name="chat" size={17} />Краткое резюме</h2>
        <p>{analysis.summary || 'Резюме отсутствует.'}</p>
        <div className="recommendations">
          <h3><Icon name="bulb" size={19} />Рекомендации</h3>
          <p>{analysis.recommendations || 'Рекомендации отсутствуют.'}</p>
        </div>
      </section>
    </div>
    <Aspects aspects={analysis.aspects ?? []} />
  </>;
}

function Aspects({ aspects }) {
  const headers = ['название', 'категория', 'упоминания', 'положительные', 'отрицательные'];
  if (!aspects.length) return <EmptyState icon="report" title="Аспекты товара не выделены" compact />;
  return <section className="card table-card">
    <h2>Аспекты товара</h2>
    <table className="data-table">
      <thead><tr>{headers.map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
      <tbody>{aspects.map((aspect, index) => {
        const mentions = Math.max(aspect.mentionCount, aspect.positiveMentions + aspect.negativeMentions, 1);
        return <tr key={`${aspect.name}-${index}`}>
          <th scope="row" data-label={headers[0]}>{aspect.name || '—'}</th>
          <td data-label={headers[1]}>{aspect.category || '—'}</td>
          <td data-label={headers[2]}>
            <span className="mention-count">{number.format(aspect.mentionCount)}
              <span className="mention-bar" aria-hidden="true">
                <i className="tone--positive" style={{ width: `${100 * aspect.positiveMentions / mentions}%` }} />
                <i className="tone--negative" style={{ width: `${100 * aspect.negativeMentions / mentions}%` }} />
              </span>
            </span>
          </td>
          <td className="positive" data-label={headers[3]}>{number.format(aspect.positiveMentions)}</td>
          <td className="negative" data-label={headers[4]}>{number.format(aspect.negativeMentions)}</td>
        </tr>;
      })}</tbody>
    </table>
  </section>;
}
