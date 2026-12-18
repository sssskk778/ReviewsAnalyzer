const statuses = {
  PENDING: {
    icon: 'time',
    heading: 'Анализ поставлен в очередь',
    detail: 'Обработка начнётся автоматически.',
    summary: 'Анализ поставлен в очередь.',
  },
  PROCESSING: {
    icon: 'time',
    heading: 'Здесь появятся результаты анализа',
    detail: 'Сервис обрабатывает отзывы. Страница обновится автоматически.',
    summary: 'Результаты появятся после завершения обработки.',
  },
  FAILED: {
    icon: 'report',
    heading: 'Не удалось завершить анализ',
    detail: 'Не удалось обработать отзывы.',
  },
  NO_DATA: {
    icon: 'box',
    heading: 'Отзывы не найдены',
    detail: 'На маркетплейсе пока нет отзывов по этому товару.',
    summary: 'У товара пока нет отзывов для анализа.',
  },
};

const unavailable = {
  icon: 'report',
  heading: 'Результат анализа недоступен',
  detail: 'Не удалось определить состояние анализа.',
};

export function analysisStatus({ status, errorMessage }) {
  const { icon, heading, detail, summary = detail } = statuses[status] ?? unavailable;
  const reason = status === 'FAILED' || status === 'NO_DATA' ? errorMessage?.trim() : '';
  return { icon, heading, detail: reason || detail, summary: reason || summary };
}
