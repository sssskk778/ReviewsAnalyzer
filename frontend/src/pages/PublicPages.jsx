import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api/reviews.js';
import { useAction } from '../hooks/useAction.js';
import { Button, ErrorState, Field, Icon, IconTile, Sentiment } from '../components/ui.jsx';

const steps = [
  ['box', 'Добавьте товар', 'Укажите название и ссылку на карточку товара на Wildberries'],
  ['graph', 'Запустите анализ', 'Сервис соберёт отзывы, определит их тональность и выделит ключевые темы'],
  ['bulb', 'Посмотрите рекомендации', 'Откройте отчёт, чтобы узнать, что хвалят покупатели и что стоит улучшить'],
];

const faq = [
  ['Что такое ReviewsAnalyzer?', 'Это сервис для автоматического анализа отзывов о товарах на Wildberries. Он помогает быстро понять, что покупателям нравится, а что стоит улучшить.'],
  ['Какие товары можно анализировать?', 'Можно добавить товар с Wildberries по ссылке на его карточку.'],
  ['Как добавить товар?', 'Откройте «Мои товары», выберите «Добавить товар», укажите ссылку на карточку и название.'],
  ['Что показывает результат анализа?', 'В отчёте есть средняя оценка, тональность отзывов, основные аспекты товара, выводы и рекомендации.'],
  ['Сколько времени занимает анализ?', 'Отчёт появится после обработки отзывов. Текущий статус доступен в карточке товара и в истории.'],
  ['Можно ли запустить анализ повторно?', 'Да. Откройте товар и запустите новый анализ после завершения предыдущего.'],
];

const plans = [
  {
    name: 'FREE', price: '0₽', description: 'Чтобы познакомиться с возможностями сервиса',
    features: ['Добавление товаров', 'Анализ отзывов', 'Тональность и основные аспекты', 'История проведённых анализов'],
  },
  {
    name: 'PRO', price: '500₽', description: 'Для регулярной работы с отзывами',
    features: ['Все возможности базового тарифа', 'Больше анализов в месяц', 'Сравнение результатов анализов', 'Удобная работа с несколькими товарами'],
  },
  {
    name: 'VIP', price: '700₽', description: 'Для команд и больших каталогов',
    features: ['Все возможности сервиса', 'Безлимитное количество анализов', 'Помощь с подключением', 'Обсуждение задач команды'],
  },
];

const sampleReport = { totalReviews: 120, positiveReviews: 90, neutralReviews: 15, negativeReviews: 15 };

function PublicIntro({ title, children }) {
  return <>
    <p className="public-crumb">{title}/</p>
    <div className="public-intro"><h1>{title}</h1>{children && <p>{children}</p>}</div>
  </>;
}

export function Home() {
  const [openQuestion, setOpenQuestion] = useState(0);
  return <main className="public-container public-main">
    <p className="public-crumb">Главная/</p>
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-grid" aria-hidden="true" />
      <div className="hero-copy">
        <h1 id="hero-title">Что покупатели <span>говорят о товаре</span></h1>
        <p>AI Review Analyzer собирает отзывы с Wildberries, находит причины недовольства и предлагает, что можно улучшить в товаре.</p>
        <Button className="hero-cta" to="/projects" variant="primary">Перейти к товарам<Icon name="arrows" /></Button>
      </div>
      <aside className="hero-report" aria-label="Пример анализа">
        <div className="hero-report-title">
          <Icon name="report" size={21} />
          <span>Кофемашина Barista Home</span>
          <span className="status status--completed">Пример отчёта</span>
        </div>
        <div className="hero-report-chart">
          <h2>Тональность отзывов</h2>
          <Sentiment analysis={sampleReport} />
        </div>
        <div className="hero-report-rating"><Icon name="star" size={17} /> Средняя оценка <strong>4,5 / 5</strong></div>
      </aside>
    </section>
    <section className="public-section" id="about">
      <h2>Как это работает</h2>
      <div className="steps-grid">{steps.map(([icon, title, copy]) => <article className="card step" key={title}>
        <IconTile name={icon} />
        <h3>{title}</h3>
        <p>{copy}</p>
      </article>)}</div>
    </section>
    <section className="public-section faq" id="faq">
      <h2>FAQ</h2>
      <p>Ответы на популярные вопросы о работе сервиса</p>
      <div className="faq-items">{faq.map(([question, answer], index) => {
        const open = index === openQuestion;
        return <article className="faq-item" key={question}>
          <h3><button type="button" onClick={() => setOpenQuestion(open ? -1 : index)} aria-expanded={open} aria-controls={`faq-${index}`}>{question}<span aria-hidden="true">{open ? '−' : '+'}</span></button></h3>
          <p id={`faq-${index}`} hidden={!open}>{answer}</p>
        </article>;
      })}</div>
    </section>
  </main>;
}

export function Pricing() {
  return <main className="public-container public-main public-main--inner">
    <PublicIntro title="Тарифы">Выберите подходящий формат работы с Reviews Analyzer.<br />Все возможности сервиса — для более понятной работы с отзывами и обратной связью покупателей.</PublicIntro>
    <div className="plan-grid">{plans.map(plan => <article className={`card plan ${plan.name === 'PRO' ? 'plan--featured' : ''}`} key={plan.name}>
      <h2>{plan.name}</h2>
      <p className="plan-price">{plan.price}</p>
      <p className="plan-description">{plan.description}</p>
      <ul>{plan.features.map(feature => <li key={feature}><span aria-hidden="true">✓</span>{feature}</li>)}</ul>
      {plan.name === 'FREE'
        ? <Button to="/projects" variant="primary">Начать пользоваться</Button>
        : <>
          <Button to={`/contacts?tariff=${plan.name}`} variant="primary">Связаться с нами</Button>
          <p className="plan-note">Онлайн-подключение пока недоступно</p>
        </>}
    </article>)}</div>
  </main>;
}

function contactValues(form) {
  return Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
}

export function Contact() {
  const [params] = useSearchParams();
  const tariff = params.get('tariff');
  const topic = ['PRO', 'VIP'].includes(tariff) ? `Подключение тарифа ${tariff}` : '';
  return <main className="public-container public-main public-main--inner">
    <PublicIntro title="Контакты">Есть вопрос о работе Reviews Analyzer или предложение по развитию сервиса?<br />Напишите нам — будем рады помочь.</PublicIntro>
    <ContactForm key={topic} topic={topic} />
    <section className="public-section contact-map">
      <h2>Где нас найти</h2>
      <p>Волгоград · центр города · площадь Павших Борцов, наш юридический адрес</p>
      <a className="map-link" href="https://yandex.ru/maps/?text=%D0%92%D0%BE%D0%BB%D0%B3%D0%BE%D0%B3%D1%80%D0%B0%D0%B4%2C%20%D0%BF%D0%BB%D0%BE%D1%89%D0%B0%D0%B4%D1%8C%20%D0%9F%D0%B0%D0%B2%D1%88%D0%B8%D1%85%20%D0%91%D0%BE%D1%80%D1%86%D0%BE%D0%B2" target="_blank" rel="noreferrer" aria-label="Площадь Павших Борцов на карте">
        <img src={`${import.meta.env.BASE_URL}design/volgograd-map.svg`} alt="Схема центра Волгограда. Отмечена площадь Павших Борцов." width="1272" height="500" loading="lazy" />
      </a>
    </section>
  </main>;
}

function ContactForm({ topic }) {
  const action = useAction();
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState('');
  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = contactValues(form);
    const issues = {};
    if (!values.name) issues.name = 'Укажите ваше имя.';
    if (!values.email || !form.elements.email.validity.valid) issues.email = 'Укажите корректный email.';
    if (!values.topic) issues.topic = 'Укажите тему обращения.';
    if (!values.message) issues.message = 'Напишите сообщение.';
    setErrors(issues);
    setSuccess('');
    action.clear();
    if (Object.keys(issues).length) return;
    void action.run(() => api.contact(values), result => {
      form.reset();
      setSuccess(result?.message || 'Сообщение отправлено');
    });
  }

  const fieldError = name => errors[name] ?? action.error?.fields?.[name];
  return <section className="contact-form card">
    <h2>Напишите нам</h2>
    <p>Заполните форму, и мы свяжемся с вами по указанной почте</p>
    <form onSubmit={submit} noValidate>
      <fieldset disabled={action.pending}>
        <div className="contact-fields">
          <Field label="Ваше имя" name="name" required autoComplete="name" placeholder="Как к вам обращаться" error={fieldError('name')} />
          <Field label="Электронная почта" name="email" type="email" required autoComplete="email" placeholder="example@mail.com" error={fieldError('email')} />
        </div>
        <Field label="Тема обращения" name="topic" required defaultValue={topic} placeholder="Укажите тему сообщения" error={fieldError('topic')} />
        <Field label="Сообщение" name="message" required multiline rows={5} placeholder="Опишите ваш вопрос или предложение…" error={fieldError('message')} />
        {action.error && <ErrorState error={action.error} inline />}
        {success && <div className="notice notice--success" role="status">{success}</div>}
        <Button variant="primary" type="submit">{action.pending ? 'Отправляем…' : 'Отправить сообщение'}</Button>
      </fieldset>
    </form>
  </section>;
}
