import { useState } from 'react';
import AnimatedSection from '../../components/AnimatedSection/AnimatedSection';
import ProductCard from '../../components/ProductCard/ProductCard';
import { StaggerGrid, StaggerItem } from '../../components/StaggerChildren/StaggerChildren';
import { categories, products } from '../../data/catalogData';
import './Catalog.css';

function Catalog() {
  const [activeCategory, setActiveCategory] = useState('all');

  const filtered =
    activeCategory === 'all'
      ? products
      : products.filter((p) => p.category === activeCategory);

  return (
    <section className="page catalog">
      <AnimatedSection as="div" className="catalog__intro">
        <h1 className="page__title">Каталог оборудования</h1>
        <p className="page__description">
          Официальные поставки Longi Solar, инверторов Deye и Solis,
          аккумуляторов Pylontech и комплектующих для монтажа.
        </p>
      </AnimatedSection>

      <AnimatedSection as="div" className="catalog__filters" delay={0.05}>
        <div className="catalog-filter" role="tablist" aria-label="Категории товаров">
          {categories.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeCategory === id}
              className={`catalog-filter__btn${activeCategory === id ? ' catalog-filter__btn--active' : ''}`}
              onClick={() => setActiveCategory(id)}
            >
              {label}
            </button>
          ))}
        </div>

        <p className="catalog-count">
          {filtered.length}{' '}
          {filtered.length === 1 ? 'товар' : filtered.length < 5 ? 'товара' : 'товаров'}
        </p>
      </AnimatedSection>

      <StaggerGrid className="catalog-grid" gridKey={activeCategory} trigger="mount">
        {filtered.map((product) => (
          <StaggerItem key={product.id}>
            <ProductCard product={product} />
          </StaggerItem>
        ))}
      </StaggerGrid>
    </section>
  );
}

export default Catalog;
