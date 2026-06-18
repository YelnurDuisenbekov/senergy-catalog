import { formatPrice } from '../../data/systemsData';
import { useRequestForm } from '../../context/RequestFormContext';
import './SystemBlock.css';

const systemTypeMap = {
  grid: 'Сетевая',
  autonomous: 'Автономная',
  hybrid: 'Гибридная',
};

function SystemBlock({ system }) {
  const { openRequestForm } = useRequestForm();
  const { title, description, diagram, equipment, pros, cons, priceFrom } = system;

  return (
    <article className="system-block" id={system.id}>
      <header className="system-block__header">
        <h2 className="system-block__title">{title}</h2>
        <p className="system-block__description">{description}</p>
      </header>

      <div className="system-block__visual">
        <div className="system-diagram">
          <p className="system-diagram__label">Схема работы</p>
          <div className="system-diagram__flow">
            {diagram.map((step, index) => (
              <div key={step} className="system-diagram__step-wrap">
                <div className="system-diagram__step">{step}</div>
                {index < diagram.length - 1 && (
                  <span className="system-diagram__arrow" aria-hidden="true">
                    →
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="system-photo">
          <span className="system-photo__placeholder">Фото объекта</span>
        </div>
      </div>

      <div className="system-block__table-wrap">
        <h3 className="system-block__subtitle">Состав оборудования</h3>
        <table className="system-table">
          <thead>
            <tr>
              <th>Модель</th>
              <th>Характеристика</th>
            </tr>
          </thead>
          <tbody>
            {equipment.map((row) => (
              <tr key={row.model}>
                <td data-label="Модель">{row.model}</td>
                <td data-label="Характеристика">{row.spec}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="system-pros-cons">
        <div className="system-pros-cons__col">
          <h3 className="system-block__subtitle system-block__subtitle--pros">Плюсы</h3>
          <ul className="system-list system-list--pros">
            {pros.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="system-pros-cons__col">
          <h3 className="system-block__subtitle system-block__subtitle--cons">Минусы</h3>
          <ul className="system-list system-list--cons">
            {cons.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      <footer className="system-block__footer">
        <div className="system-price">
          <span className="system-price__label">Стоимость</span>
          <span className="system-price__value">от {formatPrice(priceFrom)} ₸</span>
        </div>
        <button
          type="button"
          className="system-block__cta"
          onClick={() => openRequestForm({ systemType: systemTypeMap[system.id] })}
        >
          Получить КП
        </button>
      </footer>
    </article>
  );
}

export default SystemBlock;
