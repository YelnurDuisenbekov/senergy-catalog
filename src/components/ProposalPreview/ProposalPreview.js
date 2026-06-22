import { formatPrice } from '../../data/catalogData';
import { lineTotal } from '../../utils/proposalCalculator';
import './ProposalPreview.css';

function formatDate(iso) {
  if (!iso) return '—';
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(iso));
}

function ProposalPreview({ meta, lines, total, clientName, clientCompany, clientPhone }) {
  return (
    <div className="proposal-preview">
      <header className="proposal-preview__header">
        <div>
          <p className="proposal-preview__brand">
            <span className="proposal-preview__brand-accent">S</span>energy
          </p>
          <p className="proposal-preview__subtitle">Коммерческое предложение</p>
        </div>
        <div className="proposal-preview__meta-block">
          <p>Дата: {formatDate(meta?.generatedAt)}</p>
          <p>№ КП-{formatDate(meta?.generatedAt).replace(/\s/g, '-').slice(0, 10)}</p>
        </div>
      </header>

      {(clientName || clientCompany || clientPhone) && (
        <section className="proposal-preview__client">
          <h3>Клиент</h3>
          {clientCompany && <p><strong>Компания:</strong> {clientCompany}</p>}
          {clientName && <p><strong>Контакт:</strong> {clientName}</p>}
          {clientPhone && <p><strong>Телефон:</strong> {clientPhone}</p>}
        </section>
      )}

      <section className="proposal-preview__params">
        <div className="proposal-preview__param">
          <span>Тип СЭС</span>
          <strong>{meta?.systemLabel}</strong>
        </div>
        <div className="proposal-preview__param">
          <span>Запрошенная мощность</span>
          <strong>{meta?.requestedPowerKw} кВт</strong>
        </div>
        <div className="proposal-preview__param">
          <span>Установленная мощность</span>
          <strong>{meta?.dcPowerKw} кВт ({meta?.panelCount} панелей)</strong>
        </div>
        <div className="proposal-preview__param">
          <span>Расположение</span>
          <strong>{meta?.locationLabel}</strong>
        </div>
      </section>

      <table className="proposal-preview__table">
        <thead>
          <tr>
            <th>№</th>
            <th>Наименование</th>
            <th>Модель</th>
            <th>Кол-во</th>
            <th>Ед.</th>
            <th>Цена, ₸</th>
            <th>Сумма, ₸</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line, index) => (
            <tr key={line.id}>
              <td>{index + 1}</td>
              <td>
                {line.name}
                {line.note && <span className="proposal-preview__note">{line.note}</span>}
              </td>
              <td>{line.model}</td>
              <td>{line.quantity}</td>
              <td>{line.unit}</td>
              <td>{formatPrice(line.unitPrice)}</td>
              <td>{formatPrice(lineTotal(line))}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={6}>Итого по оборудованию</td>
            <td>{formatPrice(total)} ₸</td>
          </tr>
        </tfoot>
      </table>

      <footer className="proposal-preview__footer">
        <p>
          Стоимость указана по прайсу Senergy на дату формирования КП. Монтажные работы,
          проектирование и подключение к сети рассчитываются отдельно.
        </p>
        <p>
          <strong>Senergy</strong> — официальный дистрибьютор солнечного оборудования в Казахстане.
          г. Шымкент · +7 (XXX) XXX-XX-XX · info@senergy.kz
        </p>
      </footer>
    </div>
  );
}

export default ProposalPreview;
