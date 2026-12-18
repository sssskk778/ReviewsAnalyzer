import { useCallback } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { api, formatDate, number } from '../api/reviews.js';
import { analysisTitle } from '../analysisNavigation.js';
import { analysisStatus } from '../analysisStatus.js';
import { useResource } from '../hooks/useResource.js';
import { BackLink, Button, EmptyState, ErrorState, Icon, IconTile, Loading, PageHeading, Sentiment } from '../components/ui.jsx';
import { RatingDistribution } from '../components/RatingDistribution.jsx';

export function Analysis() {
  const { analysis: resource, crumbs } = useOutletContext();
  const analysis = resource.data;
  if (resource.pending && !analysis) return <Loading className="loading--page" />;
  const [backLabel, backPath] = crumbs.at(-2);
  return <>
    <BackLink to={backPath ?? '/projects'}>{backPath ? backLabel : 'Мои товары'}</BackLink>
    {resource.error && <ErrorState error={resource.error} retry={resource.reload} />}
    {analysis && <AnalysisContent analysis={analysis} />}
  </>;
}

function AnalysisContent({ analysis }) {
  const { projectId, status } = analysis;
  const loadProject = useCallback(signal => api.project(projectId, signal), [projectId]);
  const project = useResource(loadProject);
  const complete = status === 'COMPLETED';
  return <div className={complete ? 'analysis-page' : 'analysis-page analysis-page--status'}>
    <PageHeading className="page-heading--detail" title={analysisTitle(analysis)}
      actions={<Button to={`/history?project=${projectId}`}><Icon name="time" />История анализов</Button>}>
      <Link to={`/projects/${projectId}`}>{project.data?.productName || 'Карточка товара'}</Link>
    </PageHeading>
    {project.error && <ErrorState error={project.error} retry={project.reload} inline />}
    {complete ? <AnalysisReport analysis={analysis} /> : <AnalysisState analysis={analysis} />}
  </div>;
}

function TimeCard({ analysis }) {
  return <dl className="card time-card">
    <div><dt>создан</dt><dd>{formatDate(analysis.createdAt, true)}</dd></div>
    <div><dt>в обработке</dt><dd>{formatDate(analysis.startedAt, true, true)}</dd></div>
    <div><dt>завершён</dt><dd>{formatDate(analysis.finishedAt, true, true)}</dd></div>
  </dl>;
}

const clockTime = new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

function formatRunTime(value, createdAt) {
  if (!value) return '—';
  const date = new Date(value);
  const created = new Date(createdAt);
  return createdAt && date.toDateString() === created.toDateString() && Number.isFinite(date.getTime())
    ? clockTime.format(date)
    : formatDate(value, true, true);
}

function AnalysisState({ analysis }) {
  const { createdAt, startedAt, finishedAt } = analysis;
  const { icon, heading, detail } = analysisStatus(analysis);
  return <>
    <dl className="analysis-timing">
      <div><dt>Создан</dt><dd>{formatDate(createdAt, true)}</dd></div>
      <div><dt>Обработка начата</dt><dd>{formatRunTime(startedAt, createdAt)}</dd></div>
      <div><dt>Завершён</dt><dd>{formatRunTime(finishedAt, createdAt)}</dd></div>
    </dl>
    <section className="analysis-state" aria-live="polite">
      <Icon name={icon} size={28} />
      <h2>{heading}</h2>
      <p>{detail}</p>
    </section>
  </>;
}

function AnalysisReport({ analysis }) {
  return <>
    <div className="analysis-report">
      <div className="card metric"><span>всего отзывов</span><strong>{number.format(analysis.totalReviews)}</strong><Icon name="chat" size={22} /></div>
      <div className="card metric metric--rating"><span>средняя оценка</span><strong>{number.format(analysis.averageRating)} / 5</strong><Icon name="star" size={22} /></div>
      <TimeCard analysis={analysis} />
      <section className="card report-panel">
        <h2><IconTile name="graph" size={17} />Тональность отзывов</h2>
        <Sentiment analysis={analysis} />
        <RatingDistribution distribution={analysis.ratingDistribution} totalReviews={analysis.totalReviews} />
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
        const colored = aspect.positiveMentions + aspect.negativeMentions;
        const mentions = Math.max(aspect.mentionCount, colored, 1);
        const positiveStop = colored ? `${100 * aspect.positiveMentions / colored}%` : '0%';
        return <tr key={`${aspect.name}-${index}`}>
          <th scope="row" data-label={headers[0]}>{aspect.name || '—'}</th>
          <td data-label={headers[1]}>{aspect.category || '—'}</td>
          <td data-label={headers[2]}>
            <span className="mention-count">{number.format(aspect.mentionCount)}
              <span className="mention-bar" aria-hidden="true">
                <i style={{ width: `${100 * colored / mentions}%`,
                  backgroundImage: `linear-gradient(to right, var(--accent) ${positiveStop}, var(--negative) ${positiveStop})` }} />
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
