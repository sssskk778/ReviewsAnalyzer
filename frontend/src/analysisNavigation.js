export function analysisDestination(id, historySearch) {
  const path = `/analyses/${id}`;
  return historySearch === undefined
    ? { to: path }
    : { to: `${path}?from=history`, state: { historySearch } };
}

export function analysisTitle(analysis) {
  return analysis?.number > 0 ? `Анализ №${analysis.number}` : 'Анализ';
}

export function analysisTrail(analysis, location) {
  const title = analysisTitle(analysis);
  if (new URLSearchParams(location.search).get('from') === 'history') {
    const historyParams = new URLSearchParams(location.state?.historySearch ?? '');
    if (analysis?.projectId) historyParams.set('project', analysis.projectId);
    return [['История анализов', historyParams.size ? `/history?${historyParams}` : '/history'], [title]];
  }
  const project = analysis?.projectId ? `/projects/${analysis.projectId}` : undefined;
  return [['Мои товары', '/projects'], ['Карточка товара', project], [title]];
}
