import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import AnimatedSection from '../../components/AnimatedSection/AnimatedSection';
import { StaggerGrid, StaggerItem } from '../../components/StaggerChildren/StaggerChildren';
import { useRequestForm } from '../../context/RequestFormContext';
import './Home.css';

const systems = [
  {
    title: 'Сетевая',
    description:
      'Подключение к центральной сети с продажей излишков энергии. Оптимальна для домов и бизнеса в городе.',
    icon: (
      <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <rect x="6" y="14" width="36" height="24" rx="3" stroke="currentColor" strokeWidth="2" />
        <path d="M6 22h36M18 14V8M30 14V8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="24" cy="28" r="4" stroke="currentColor" strokeWidth="2" />
      </svg>
    ),
  },
  {
    title: 'Автономная',
    description:
      'Полная независимость от сети с аккумуляторами. Идеальна для удалённых объектов и дач.',
    icon: (
      <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <rect x="10" y="8" width="20" height="32" rx="3" stroke="currentColor" strokeWidth="2" />
        <path d="M16 16h8M16 22h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M34 20l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M30 24h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: 'Гибридная',
    description:
      'Сочетает сеть и накопители — резерв при отключениях и экономия каждый день.',
    icon: (
      <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <circle cx="24" cy="24" r="14" stroke="currentColor" strokeWidth="2" />
        <path d="M24 14v10l7 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M8 36h32" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M14 36v-4M24 36v-6M34 36v-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
];

const advantages = [
  {
    title: 'Официальный дистрибьютор Longi',
    text: 'Прямые поставки панелей Longi Solar с полным пакетом документов и сертификатов.',
  },
  {
    title: '25 лет гарантия',
    text: 'Гарантия производителя на солнечные модули — надёжность на десятилетия вперёд.',
  },
  {
    title: 'Монтаж под ключ',
    text: 'Проектирование, монтаж и пусконаладка по всему Казахстану — от идеи до запуска.',
  },
];

const projects = Array.from({ length: 8 }, (_, i) => ({
  id: i + 1,
  title: `Объект ${i + 1}`,
  location: 'Казахстан',
}));

const reviews = [
  { name: 'Асхат К.', text: 'Установили станцию за 2 недели. Всё чётко, документы в порядке.', rating: 5 },
  { name: 'ТОО «АгроПлюс»', text: 'Гибридная система на складе — экономия на электричестве уже с первого месяца.', rating: 5 },
  { name: 'Мадина С.', text: 'Профессиональная команда, помогли с выбором мощности под наш дом.', rating: 5 },
  { name: 'Ерлан Б.', text: 'Longi панели работают отлично, монтаж аккуратный и быстрый.', rating: 5 },
];

const PHONE = '+7 (7252) 00-00-00';
const PHONE_LINK = 'tel:+77252000000';
const WHATSAPP_LINK = 'https://wa.me/77252000000';
const ADDRESS = 'г. Шымкент, ул. Байтурсынова, 15';

function Home() {
  const { openRequestForm } = useRequestForm();

  useEffect(() => {
    if (window.location.hash === '#quote-form') {
      window.setTimeout(() => {
        document.getElementById('quote-form')?.scrollIntoView({ behavior: 'smooth' });
        openRequestForm();
      }, 300);
    }
  }, [openRequestForm]);

  const scrollToProjects = () => {
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="home">
      <AnimatedSection className="home-hero">
        <div className="home-hero__inner">
          <h1 className="home-hero__title">
            Солнечные электростанции под ключ в Казахстане
          </h1>
          <p className="home-hero__subtitle">
            Официальный дистрибьютор Longi Solar · г. Шымкент · Монтаж по всему Казахстану
          </p>
          <div className="home-hero__actions">
            <button type="button" className="home-btn home-btn--gold" onClick={() => openRequestForm()}>
              Получить КП
            </button>
            <button type="button" className="home-btn home-btn--blue" onClick={scrollToProjects}>
              Смотреть объекты
            </button>
          </div>
        </div>
      </AnimatedSection>

      <div className="home__container">
        <AnimatedSection className="home-section home-systems" delay={0.05}>
          <h2 className="home-section__title">Типы систем</h2>
          <StaggerGrid className="home-systems__grid" gridKey="systems">
            {systems.map((item) => (
              <StaggerItem key={item.title}>
                <article className="home-card home-card--system">
                  <div className="home-card__icon">{item.icon}</div>
                  <h3 className="home-card__title">{item.title}</h3>
                  <p className="home-card__text">{item.description}</p>
                </article>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </AnimatedSection>

        <AnimatedSection className="home-section home-advantages" delay={0.05}>
          <h2 className="home-section__title">Преимущества</h2>
          <StaggerGrid className="home-advantages__grid" gridKey="advantages">
            {advantages.map((item) => (
              <StaggerItem key={item.title}>
                <article className="home-card home-card--advantage">
                  <div className="home-card__badge" aria-hidden="true">✓</div>
                  <h3 className="home-card__title">{item.title}</h3>
                  <p className="home-card__text">{item.text}</p>
                </article>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </AnimatedSection>

        <AnimatedSection className="home-section home-projects" delay={0.05} id="projects">
          <h2 className="home-section__title">Реализованные объекты</h2>
          <p className="home-section__subtitle">
            Более 200 установленных станций по всему Казахстану
          </p>
          <StaggerGrid className="home-projects__grid" gridKey="projects">
            {projects.map((project) => (
              <StaggerItem key={project.id}>
                <article className="home-project">
                  <div className="home-project__photo">
                    <span>Фото объекта</span>
                  </div>
                  <div className="home-project__info">
                    <h3 className="home-project__title">{project.title}</h3>
                    <p className="home-project__location">{project.location}</p>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </AnimatedSection>

        <AnimatedSection className="home-section home-reviews" delay={0.05}>
          <h2 className="home-section__title">Отзывы клиентов</h2>
          <StaggerGrid className="home-reviews__grid" gridKey="reviews">
            {reviews.map((review) => (
              <StaggerItem key={review.name}>
                <article className="home-card home-card--review">
                  <div className="home-review__stars" aria-label={`Оценка ${review.rating} из 5`}>
                    {'★'.repeat(review.rating)}
                  </div>
                  <p className="home-review__text">«{review.text}»</p>
                  <p className="home-review__author">{review.name}</p>
                </article>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </AnimatedSection>

        <AnimatedSection className="home-section" delay={0.05} id="quote-form">
          <h2 className="home-section__title">Получить расчёт</h2>
          <p className="home-section__subtitle">Оставьте заявку — менеджер подготовит коммерческое предложение</p>
          <button type="button" className="home-btn home-btn--gold" onClick={() => openRequestForm()}>
            Открыть форму заявки
          </button>
        </AnimatedSection>

        <AnimatedSection className="home-section home-contacts" delay={0.05} id="contacts">
          <h2 className="home-section__title">Контакты</h2>
          <StaggerGrid className="home-contacts__grid" gridKey="contacts">
            <StaggerItem>
              <div className="home-contacts__info">
                <div className="home-contacts__item">
                  <span className="home-contacts__label">Телефон</span>
                  <a href={PHONE_LINK} className="home-contacts__value">{PHONE}</a>
                </div>
                <div className="home-contacts__item">
                  <span className="home-contacts__label">Адрес</span>
                  <p className="home-contacts__value">{ADDRESS}</p>
                </div>
                <a
                  href={WHATSAPP_LINK}
                  className="home-btn home-btn--whatsapp"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Написать в WhatsApp
                </a>
                <Link to="/contacts" className="home-contacts__link">
                  Перейти на страницу контактов →
                </Link>
              </div>
            </StaggerItem>
            <StaggerItem>
              <div className="home-contacts__map">
                <span>Карта — скоро здесь</span>
              </div>
            </StaggerItem>
          </StaggerGrid>
        </AnimatedSection>
      </div>
    </div>
  );
}

export default Home;
