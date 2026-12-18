import { number } from '../api/reviews.js';
import { Icon } from './ui.jsx';

const ratings = [5, 4, 3, 2, 1];

function getCounts(distribution, totalReviews) {
  if (!Array.isArray(distribution) || !distribution.length) return null;

  const counts = new Map();
  for (const entry of distribution) {
    if (!entry || !ratings.includes(entry.rating) || counts.has(entry.rating)
        || !Number.isSafeInteger(entry.count) || entry.count < 0) return null;
    counts.set(entry.rating, entry.count);
  }

  const values = ratings.map(rating => counts.get(rating) ?? 0);
  const total = values.reduce((sum, count) => sum + count, 0);
  return total === totalReviews ? values : null;
}

function RatingBars({ counts }) {
  const largest = Math.max(...counts);
  const targetStep = Math.max(1, largest / 3);
  const magnitude = 10 ** Math.floor(Math.log10(targetStep));
  const step = Math.ceil(targetStep / magnitude) * magnitude;
  const limit = 3 * step;
  const ticks = [limit, 2 * step, step, 0];

  return <div className="rating-chart">
    <div className="rating-chart-axis" aria-hidden="true">
      {ticks.map(tick => <span key={tick}>{number.format(tick)}</span>)}
    </div>
    <div className="rating-chart-lines" aria-hidden="true">
      {ticks.map(tick => <i key={tick} />)}
    </div>
    <ul className="rating-chart-bars" role="list">
      {ratings.map((rating, index) => {
        const count = counts[index];
        const formatted = number.format(count);
        const featured = count > 0 && count === largest;
        return <li key={rating} className={featured ? 'rating-chart-featured' : undefined}
          style={{ '--bar-height': `${100 * count / limit}%` }}>
          <span className="rating-chart-sr">{rating} из 5 звёзд. Отзывов: {formatted}</span>
          <div className="rating-chart-track" aria-hidden="true">
            <div className="rating-chart-fill" />
            <span className="rating-chart-count">{formatted}</span>
          </div>
          <span className="rating-chart-grade" aria-hidden="true">{rating}<Icon name="star" size={13} /></span>
        </li>;
      })}
    </ul>
  </div>;
}

export function RatingDistribution({ distribution, totalReviews }) {
  const counts = getCounts(distribution, totalReviews);

  return <section className="rating-distribution" aria-labelledby="rating-distribution-heading">
    <h3 id="rating-distribution-heading">Распределение оценок</h3>
    {counts
      ? <RatingBars counts={counts} />
      : <p>Распределение оценок недоступно для этого анализа.</p>}
  </section>;
}
