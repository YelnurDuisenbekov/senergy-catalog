import { useMemo, useRef, useState } from 'react';
import AnimatedSection from '../../components/AnimatedSection/AnimatedSection';
import ProposalPreview from '../../components/ProposalPreview/ProposalPreview';
import { formatPrice, products } from '../../data/catalogData';
import { generateProposalPdf } from '../../utils/generateProposalPdf';
import {
  SYSTEM_TYPES,
  LOCATIONS,
  calculateProposal,
  calcProposalTotal,
  lineTotal,
  replaceLineProduct,
} from '../../utils/proposalCalculator';
import './Proposal.css';

const emptyClient = { name: '', company: '', phone: '' };

function Proposal() {
  const [powerKw, setPowerKw] = useState('10');
  const [systemType, setSystemType] = useState('grid');
  const [location, setLocation] = useState('roof');
  const [client, setClient] = useState(emptyClient);
  const [proposal, setProposal] = useState(null);
  const [error, setError] = useState('');
  const [pdfLoading, setPdfLoading] = useState(false);
  const previewRef = useRef(null);

  const total = useMemo(
    () => (proposal ? calcProposalTotal(proposal.lines) : 0),
    [proposal]
  );

  const handleCalculate = (e) => {
    e.preventDefault();
    setError('');
    try {
      const result = calculateProposal({
        powerKw: Number(powerKw),
        systemType,
        location,
      });
      setProposal(result);
    } catch (err) {
      setError(err.message || 'Ошибка расчёта');
      setProposal(null);
    }
  };

  const updateLine = (lineId, field, value) => {
    setProposal((prev) => {
      if (!prev) return prev;
      const lines = prev.lines.map((line) => {
        if (line.id !== lineId) return line;
        if (field === 'quantity' || field === 'unitPrice') {
          const num = Math.max(0, Number(value) || 0);
          return { ...line, [field]: num };
        }
        return { ...line, [field]: value };
      });
      return { ...prev, lines, total: calcProposalTotal(lines) };
    });
  };

  const changeLineProduct = (lineId, productId) => {
    setProposal((prev) => {
      if (!prev) return prev;
      const lines = prev.lines.map((line) =>
        line.id === lineId ? replaceLineProduct(line, productId) : line
      );
      return { ...prev, lines, total: calcProposalTotal(lines) };
    });
  };

  const removeLine = (lineId) => {
    setProposal((prev) => {
      if (!prev) return prev;
      const lines = prev.lines.filter((line) => line.id !== lineId);
      return { ...prev, lines, total: calcProposalTotal(lines) };
    });
  };

  const addLine = () => {
    const product = products[0];
    setProposal((prev) => {
      const base = prev || {
        meta: {
          requestedPowerKw: Number(powerKw),
          dcPowerKw: 0,
          panelCount: 0,
          systemType,
          systemLabel: SYSTEM_TYPES.find((s) => s.id === systemType)?.label,
          location,
          locationLabel: LOCATIONS.find((l) => l.id === location)?.label,
          generatedAt: new Date().toISOString(),
        },
        lines: [],
      };
      const newLine = {
        id: `custom-${Date.now()}`,
        productId: product.id,
        name: product.name,
        model: product.model,
        unit: product.unit || 'шт',
        quantity: 1,
        unitPrice: product.priceFrom,
        note: '',
      };
      const lines = [...base.lines, newLine];
      return { ...base, lines, total: calcProposalTotal(lines) };
    });
  };

  const handleDownloadPdf = async () => {
    if (!previewRef.current || !proposal) return;
    setPdfLoading(true);
    try {
      const slug = client.company || client.name || 'klient';
      const safeSlug = slug.replace(/[^a-zA-Zа-яА-Я0-9]/g, '-').slice(0, 30);
      await generateProposalPdf(
        previewRef.current,
        `KP-Senergy-${safeSlug}.pdf`
      );
    } catch {
      setError('Не удалось сохранить PDF. Попробуйте ещё раз.');
    } finally {
      setPdfLoading(false);
    }
  };

  return (
    <section className="page proposal">
      <AnimatedSection as="div">
        <h1 className="page__title">Коммерческое предложение</h1>
        <p className="page__description">
          Укажите параметры СЭС — система подберёт оборудование из каталога,
          рассчитает количество и стоимость. Позиции можно отредактировать
          и сохранить КП в PDF для клиента.
        </p>
      </AnimatedSection>

      <div className="proposal__layout">
        <AnimatedSection as="div" className="proposal__form-card" delay={0.05}>
          <h2 className="proposal__section-title">Параметры системы</h2>
          <form className="proposal-form" onSubmit={handleCalculate}>
            <label className="proposal-form__field">
              <span>Мощность СЭС, кВт</span>
              <input
                type="number"
                min="1"
                max="500"
                step="0.5"
                value={powerKw}
                onChange={(e) => setPowerKw(e.target.value)}
                required
              />
            </label>

            <fieldset className="proposal-form__fieldset">
              <legend>Тип СЭС</legend>
              <div className="proposal-form__options">
                {SYSTEM_TYPES.map(({ id, label }) => (
                  <label key={id} className="proposal-form__option">
                    <input
                      type="radio"
                      name="systemType"
                      value={id}
                      checked={systemType === id}
                      onChange={(e) => setSystemType(e.target.value)}
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="proposal-form__fieldset">
              <legend>Расположение</legend>
              <div className="proposal-form__options">
                {LOCATIONS.map(({ id, label }) => (
                  <label key={id} className="proposal-form__option">
                    <input
                      type="radio"
                      name="location"
                      value={id}
                      checked={location === id}
                      onChange={(e) => setLocation(e.target.value)}
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <button type="submit" className="proposal-form__submit">
              Рассчитать КП
            </button>
            {error && <p className="proposal-form__error">{error}</p>}
          </form>

          {proposal && (
            <>
              <h2 className="proposal__section-title proposal__section-title--spaced">
                Данные клиента
              </h2>
              <div className="proposal-form proposal-form--client">
                <label className="proposal-form__field">
                  <span>Компания</span>
                  <input
                    type="text"
                    value={client.company}
                    onChange={(e) => setClient({ ...client, company: e.target.value })}
                    placeholder="ТОО «Пример»"
                  />
                </label>
                <label className="proposal-form__field">
                  <span>Контактное лицо</span>
                  <input
                    type="text"
                    value={client.name}
                    onChange={(e) => setClient({ ...client, name: e.target.value })}
                    placeholder="Иван Иванов"
                  />
                </label>
                <label className="proposal-form__field">
                  <span>Телефон</span>
                  <input
                    type="tel"
                    value={client.phone}
                    onChange={(e) => setClient({ ...client, phone: e.target.value })}
                    placeholder="+7 (XXX) XXX XXXX"
                  />
                </label>
              </div>
            </>
          )}
        </AnimatedSection>

        {proposal && (
          <AnimatedSection as="div" className="proposal__result" delay={0.1}>
            <div className="proposal__result-header">
              <h2 className="proposal__section-title">Состав оборудования</h2>
              <div className="proposal__result-actions">
                <button type="button" className="proposal-btn proposal-btn--outline" onClick={addLine}>
                  + Добавить позицию
                </button>
                <button
                  type="button"
                  className="proposal-btn proposal-btn--gold"
                  onClick={handleDownloadPdf}
                  disabled={pdfLoading}
                >
                  {pdfLoading ? 'Сохранение…' : 'Сохранить PDF'}
                </button>
              </div>
            </div>

            <div className="proposal-editor">
              <div className="proposal-editor__head">
                <span>Оборудование</span>
                <span>Кол-во</span>
                <span>Цена, ₸</span>
                <span>Сумма</span>
                <span />
              </div>
              {proposal.lines.map((line) => (
                <div key={line.id} className="proposal-editor__row">
                  <div className="proposal-editor__product">
                    <select
                      value={line.productId}
                      onChange={(e) => changeLineProduct(line.id, e.target.value)}
                      aria-label="Выбор оборудования"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — {p.model}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      className="proposal-editor__note"
                      value={line.note || ''}
                      onChange={(e) => updateLine(line.id, 'note', e.target.value)}
                      placeholder="Примечание"
                    />
                  </div>
                  <div className="proposal-editor__qty">
                    <input
                      type="number"
                      min="0"
                      value={line.quantity}
                      onChange={(e) => updateLine(line.id, 'quantity', e.target.value)}
                    />
                    <span>{line.unit}</span>
                  </div>
                  <input
                    type="number"
                    min="0"
                    className="proposal-editor__price"
                    value={line.unitPrice}
                    onChange={(e) => updateLine(line.id, 'unitPrice', e.target.value)}
                  />
                  <span className="proposal-editor__sum">{formatPrice(lineTotal(line))} ₸</span>
                  <button
                    type="button"
                    className="proposal-editor__remove"
                    onClick={() => removeLine(line.id)}
                    aria-label="Удалить позицию"
                  >
                    ×
                  </button>
                </div>
              ))}
              <div className="proposal-editor__total">
                <span>Итого</span>
                <strong>{formatPrice(total)} ₸</strong>
              </div>
            </div>

            <div className="proposal__preview-wrap" ref={previewRef}>
              <p className="proposal__preview-label">Предпросмотр для PDF</p>
              <ProposalPreview
                meta={proposal.meta}
                lines={proposal.lines}
                total={total}
                clientName={client.name}
                clientCompany={client.company}
                clientPhone={client.phone}
              />
            </div>
          </AnimatedSection>
        )}
      </div>
    </section>
  );
}

export default Proposal;
