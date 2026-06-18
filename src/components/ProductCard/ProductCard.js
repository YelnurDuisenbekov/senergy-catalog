import { formatPrice } from '../../data/catalogData';
import { useRequestForm } from '../../context/RequestFormContext';
import './ProductCard.css';

function ProductCard({ product }) {
  const { openRequestForm } = useRequestForm();
  const { name, model, specs, country, priceFrom } = product;

  return (
    <article className="product-card">
      <div className="product-card__photo">
        <span>Фото товара</span>
      </div>

      <div className="product-card__body">
        <h3 className="product-card__name">{name}</h3>
        <p className="product-card__model">{model}</p>

        <ul className="product-card__specs">
          {specs.map((spec) => (
            <li key={spec}>{spec}</li>
          ))}
        </ul>

        <p className="product-card__country">
          Страна: <span>{country}</span>
        </p>

        <div className="product-card__footer">
          <p className="product-card__price">
            {priceFrom != null ? (
              <>от {formatPrice(priceFrom)} ₸</>
            ) : (
              'Уточнить цену'
            )}
          </p>
          <button
            type="button"
            className="product-card__order"
            onClick={() => openRequestForm({ note: `Заказ: ${name}, ${model}` })}
          >
            Заказать
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
