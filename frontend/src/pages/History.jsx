import { useCallback } from 'react';
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { api, formatDate, statusNames } from '../api/reviews.js';
import { analysisDestination, analysisTitle } from '../analysisNavigation.js';
import { useResource } from '../hooks/useResource.js';
import { useDashboardReload } from '../components/DashboardEvents.jsx';
import { useStartAnalysis } from '../hooks/useStartAnalysis.js';
import { includesSearch, useListParams, usePagedList } from '../hooks/usePagedList.js';
import { Button, EmptyState, ErrorState, Icon, Loading, PageHeading, Pagination, ProductImage, Rating, SearchControls, StatusBadge } from '../components/ui.jsx';

const allowed = Object.keys(statusNames);
const options = [['', 'Все статусы'], ...Object.entries(statusNames)];
const chooseProduct = '/projects?pick=history';

function matchesAnalysis(analysis, term) {
  return [`№${analysis.number}`, formatDate(analysis.createdAt, true), statusNames[analysis.status]].some(value => includesSearch(value, term));
}

export function History() {
  const [params] = useSearchParams();
  const projectId = params.get('project');
  return <div className="management-page">
    <PageHeading title="История анализов">Все запуски анализа отзывов по выбранному товару</PageHeading>
    {!projectId ? <SelectDefault />
      : /^[1-9]\d{0,18}$/.test(projectId) ? <HistoryContent key={projectId} projectId={projectId} />
        : <EmptyState title="Товар не найден" action={<Button to={chooseProduct}>Выбрать другой товар</Button>} />}
  </div>;
}

function SelectDefault() {
  const load = useCallback(signal => api.projects({ page: 0, sortDirection: 'DESC' }, signal), []);
  const projects = useResource(load);
  if (projects.pending) return <Loading className="loading--page" />;
  if (projects.error) return <ErrorState error={projects.error} retry={projects.reload} />;
  const product = projects.data?.items[0];
  if (product) return <Navigate to={`/history?project=${product.id}`} replace />;
  return <EmptyState icon="time" title="Здесь пока нет анализов"
    action={<Button variant="primary" to="/projects"><Icon name="plus" />Добавить товар</Button>}>
    Добавьте товар Wildberries, чтобы запустить первый анализ.
  </EmptyState>;
}

function HistoryContent({ projectId }) {
  const { search } = useLocation();
  const loadProject = useCallback(signal => api.project(projectId, signal), [projectId]);
  const loadPage = useCallback((query, signal) => api.analyses(projectId, query, signal), [projectId]);
  const project = useResource(loadProject);
  const state = useListParams('status', allowed);
  const analyses = usePagedList(loadPage, 'status', state, matchesAnalysis, { keepDataOnReload: true });
  useDashboardReload('analysis-changed', analyses.reload, { projectId });
  const action = useStartAnalysis(projectId, analyses.reload, search);
  const filtered = state.query.trim() !== '' || !!state.filter;

  if (project.pending) return <Loading className="loading--page" />;
  if (project.error) return <><ErrorState error={project.error} retry={project.reload} /><Button to={chooseProduct}>Выбрать другой товар</Button></>;

  function resetFilters() {
    state.change('reset', '');
  }

  return <>
    <section className="card selected-project">
      <Link to={`/projects/${projectId}`} aria-label={project.data.productName}><ProductImage product={project.data} mode="small" /></Link>
      <div><span>Товар</span><Link to={`/projects/${projectId}`}>{project.data.productName}</Link></div>
      <Button to={chooseProduct}>Выбрать другой товар<Icon name="arrows" /></Button>
    </section>

    {(filtered || !!analyses.items?.length || analyses.pending) && <SearchControls
      state={state} placeholder="Поиск анализов" filterName="status" filterLabel="Статус анализа" options={options} />}
    {action.error && <ErrorState error={action.error} inline />}
    {analyses.error && <ErrorState error={analyses.error} retry={analyses.reload} />}
    {analyses.pending && !analyses.items ? <Loading className="loading--page" /> : analyses.items?.length
      ? <>
        <HistoryTable analyses={analyses.items} search={search} />
        <Pagination page={state.page} total={analyses.totalPages} onChange={value => state.change('page', value)} />
      </>
      : !analyses.error && <EmptyState icon={filtered ? 'search' : 'time'} title={filtered ? 'Анализы не найдены' : 'Здесь пока нет анализов'}
        action={filtered ? <Button onClick={resetFilters}>Сбросить фильтры</Button>
          : state.page > 0 ? <Button onClick={() => state.change('page', 0)}>На первую страницу</Button>
          : <Button variant="primary" busy={action.pending} onClick={action.start}><Icon name="graph" />Запустить анализ</Button>}>
        {filtered ? 'Измените запрос или выберите другой статус.' : 'Запустите первый анализ, чтобы здесь появилась история.'}
      </EmptyState>}
    {analyses.error && state.page > 0 && <Button onClick={() => state.change('page', 0)}>На первую страницу</Button>}
  </>;
}

function HistoryTable({ analyses, search }) {
  const headers = ['анализ', 'дата запуска', 'статус', 'отзывов', 'средняя оценка'];
  return <div className="card table-card">
    <table className="data-table" aria-label="История анализов товара">
      <thead><tr>{headers.map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
      <tbody>{analyses.map(analysis => <tr key={analysis.id}>
        <th scope="row" data-label={headers[0]}><Link {...analysisDestination(analysis.id, search)}
          aria-label={`Открыть ${analysisTitle(analysis).toLowerCase()}`}>{analysis.number > 0 ? `№${analysis.number}` : 'Анализ'}</Link></th>
        <td data-label={headers[1]}>{formatDate(analysis.createdAt, true)}</td>
        <td data-label={headers[2]}><StatusBadge status={analysis.status} /></td>
        <td data-label={headers[3]}>{analysis.status === 'COMPLETED' ? analysis.totalReviews : '—'}</td>
        <td data-label={headers[4]}>{analysis.status === 'COMPLETED' ? <Rating value={analysis.averageRating} /> : '—'}</td>
      </tr>)}</tbody>
    </table>
  </div>;
}
