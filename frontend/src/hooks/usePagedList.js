import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useResource } from './useResource.js';

const normalized = value => String(value ?? '').trim().toLocaleLowerCase('ru-RU').replaceAll('ё', 'е');

async function searchPages(readPage, query, term, matches, signal) {
  const first = await readPage({ ...query, page: 0 }, signal);
  const found = first.items.filter(item => matches(item, term));
  const seen = new Set(found.map(item => item.id));
  for (let page = 1; page < first.totalPages; page++) {
    const next = await readPage({ ...query, page }, signal);
    for (const item of next.items) {
      if (matches(item, term) && !seen.has(item.id)) {
        seen.add(item.id);
        found.push(item);
      }
    }
  }
  return { items: found, size: first.size, totalPages: Math.ceil(found.length / first.size) };
}

export function useListParams(filterName, allowed) {
  const [params, setParams] = useSearchParams();
  const rawPage = Number(params.get('page'));
  const page = Number.isSafeInteger(rawPage) && rawPage >= 0 && rawPage <= 2147483647 ? rawPage : 0;
  const sortDirection = params.get('sort') === 'ASC' ? 'ASC' : 'DESC';
  const rawFilter = params.get(filterName);
  const filter = allowed.includes(rawFilter) ? rawFilter : '';
  const query = params.get('q') ?? '';

  function change(key, value) {
    setParams(previous => {
      const next = new URLSearchParams(previous);
      if (key === 'reset') {
        next.delete('q');
        next.delete(filterName);
        next.delete('sort');
      } else if (value) next.set(key, value);
      else next.delete(key);
      if (key !== 'page') next.delete('page');
      return next;
    }, { replace: key === 'q' });
  }

  return { page, sortDirection, filter, query, change };
}

export function usePagedList(readPage, filterName, params, matches, { keepDataOnReload = false } = {}) {
  const { query, page, sortDirection, filter } = params;
  const [term, setTerm] = useState(() => normalized(query));
  useEffect(() => {
    const timeout = setTimeout(() => setTerm(normalized(query)), 300);
    return () => clearTimeout(timeout);
  }, [query]);

  const serverPage = term ? 0 : page;
  const load = useCallback(signal => {
    const criteria = { [filterName]: filter, sortDirection };
    if (term) return searchPages(readPage, criteria, term, matches, signal);
    return readPage({ ...criteria, page: serverPage }, signal);
  }, [readPage, filterName, filter, sortDirection, term, matches, serverPage]);

  const resource = useResource(load, { keepDataOnReload });
  const result = resource.data;
  const items = term && result ? result.items.slice(page * result.size, (page + 1) * result.size) : result?.items;
  return { ...resource, items, totalPages: result?.totalPages ?? 0, searching: !!term, pending: resource.pending || normalized(query) !== term };
}

export function includesSearch(value, term) {
  return normalized(value).includes(term);
}
