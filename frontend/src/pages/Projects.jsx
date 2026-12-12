import { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { api, article, formatDate, marketplaceNames } from '../api/reviews.js';
import { includesSearch, useListParams, usePagedList } from '../hooks/usePagedList.js';
import { Button, EmptyState, ErrorState, Icon, IconTile, Loading, PageHeading, Pagination, ProductImage, ProductMeta, SearchControls } from '../components/ui.jsx';
import { ProjectForm } from '../components/ProjectForms.jsx';

const options = [['', 'Все площадки'], ...Object.entries(marketplaceNames)];
const allowed = Object.keys(marketplaceNames);
function matchesProject(project, term) {
  return [project.productName, article(project), project.marketplaceUrl].some(value => includesSearch(value, term));
}

export function Projects() {
  const state = useListParams('marketplace', allowed);
  const projects = usePagedList(api.projects, 'marketplace', state, matchesProject);
  const [showForm, setShowForm] = useState(false);
  const [params, setParams] = useSearchParams();
  const choosingHistory = params.get('pick') === 'history';
  const reset = () => {
    const next = new URLSearchParams();
    if (choosingHistory) next.set('pick', 'history');
    setParams(next);
  };
  const filterActive = state.query.trim() !== '' || !!state.filter;

  function refreshAfterAdd() {
    setShowForm(false);
    reset();
    projects.reload();
  }

  return <div className="management-page">
    <PageHeading title={choosingHistory ? 'Выберите товар' : 'Мои товары'}>
      {choosingHistory ? 'Откройте историю анализов нужного товара' : 'Товары Wildberries, которые вы добавили для анализа отзывов'}
    </PageHeading>

    {(filterActive || !!projects.items?.length || projects.pending) && <SearchControls
      state={state} placeholder="Поиск товаров" filterName="marketplace" filterLabel="Маркетплейс" options={options} />}

    {projects.pending ? <Loading label="Загружаем товары…" /> : projects.error
      ? <><ErrorState error={projects.error} retry={projects.reload} />{state.page > 0 && <Button onClick={() => state.change('page', 0)}>На первую страницу</Button>}</>
      : projects.items?.length
        ? <>
          <div className="product-grid">
            {projects.items.map(project => <ProductCard key={project.id} project={project} history={choosingHistory} />)}
            {!choosingHistory && <button className="card add-card" type="button" onClick={() => setShowForm(true)}>
              <IconTile name="plus" size={25} /><strong>Добавьте товар</strong><span>по ссылке с Wildberries</span>
            </button>}
          </div>
          <Pagination page={state.page} total={projects.totalPages} onChange={value => state.change('page', value)} />
        </>
        : <EmptyState title={filterActive ? 'Товары не найдены' : 'Здесь пока нет товаров'} icon={filterActive ? 'search' : 'box'}
          action={filterActive
            ? <Button onClick={reset}>Сбросить фильтры</Button>
            : state.page > 0
              ? <Button onClick={() => state.change('page', 0)}>На первую страницу</Button>
              : <Button variant="primary" onClick={() => setShowForm(true)}><Icon name="plus" />Добавить товар</Button>}>
          {filterActive ? 'Измените запрос или выберите другой маркетплейс.' : 'Добавьте товар Wildberries, чтобы запустить анализ отзывов.'}
        </EmptyState>}
    {showForm && <ProjectForm onClose={() => setShowForm(false)} onSaved={refreshAfterAdd} />}
  </div>;
}

function ProductCard({ project, history }) {
  const to = history ? `/history?project=${project.id}` : `/projects/${project.id}`;
  return <article className="card product-card">
    <Link className="product-card-image" to={to} aria-label={project.productName}><ProductImage product={project} badge /></Link>
    <h2><Link to={to}>{project.productName}</Link></h2>
    <div className="product-meta"><ProductMeta product={project} /><time dateTime={project.createdAt}>{formatDate(project.createdAt)}</time></div>
    <div className="product-card-action"><Button to={to}>{history ? 'Открыть историю' : 'Открыть товар'}<Icon name="arrows" /></Button></div>
  </article>;
}
