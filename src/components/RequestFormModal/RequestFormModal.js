import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useRequestForm } from '../../context/RequestFormContext';
import {
  formOptions,
  formatPhoneInput,
  getPhoneDigits,
  initialFormState,
  PHONE_DIGITS_LENGTH,
  PHONE_ERROR,
  PHONE_PREFIX,
  submitRequestForm,
  validatePhone,
} from '../../utils/requestForm';
import './RequestFormModal.css';

function RequestFormModal() {
  const { isOpen, closeRequestForm, prefill } = useRequestForm();
  const [form, setForm] = useState(initialFormState);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [phoneError, setPhoneError] = useState('');

  const phoneDigits = getPhoneDigits(form.phone);

  useEffect(() => {
    if (!isOpen) return;

    setForm({
      ...initialFormState,
      systemType: prefill.systemType || initialFormState.systemType,
      note: prefill.note || '',
    });
    setStatus('idle');
    setError('');
    setPhoneError('');
  }, [isOpen, prefill]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeRequestForm();
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, closeRequestForm]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePhoneChange = (event) => {
    const formatted = formatPhoneInput(event.target.value);
    setForm((prev) => ({ ...prev, phone: formatted }));
    setPhoneError('');
    setError('');
  };

  const handlePhoneKeyDown = (event) => {
    const digits = getPhoneDigits(form.phone);

    if (/^\d$/.test(event.key) && digits.length >= PHONE_DIGITS_LENGTH) {
      event.preventDefault();
      setPhoneError(PHONE_ERROR);
      return;
    }

    if (
      (event.key === 'Backspace' || event.key === 'Delete') &&
      digits.length === 0
    ) {
      event.preventDefault();
    }
  };

  const handlePhonePaste = (event) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData('text');
    const formatted = formatPhoneInput(form.phone + pasted);
    setForm((prev) => ({ ...prev, phone: formatted }));
    setPhoneError('');
  };

  const handlePhoneBlur = () => {
    const digits = getPhoneDigits(form.phone);
    if (digits.length > 0 && digits.length !== PHONE_DIGITS_LENGTH) {
      setPhoneError(PHONE_ERROR);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setPhoneError('');

    if (!form.name.trim()) {
      setError('Укажите имя');
      return;
    }

    const phoneValidationError = validatePhone(form.phone);
    if (phoneValidationError) {
      setPhoneError(phoneValidationError);
      return;
    }

    setStatus('submitting');

    try {
      await submitRequestForm(form);
      setStatus('success');
    } catch (err) {
      setStatus('idle');
      setError(err.message || 'Не удалось отправить заявку. Попробуйте позже.');
    }
  };

  const handleClose = () => {
    if (status === 'submitting') return;
    closeRequestForm();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="request-modal" role="presentation">
          <motion.div
            className="request-modal__backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
          />
          <motion.div
            className="request-modal__dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="request-modal-title"
            initial={{ opacity: 0, y: 32, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <button
              type="button"
              className="request-modal__close"
              aria-label="Закрыть"
              onClick={handleClose}
              disabled={status === 'submitting'}
            >
              ×
            </button>

            {status === 'success' ? (
              <div className="request-modal__success">
                <div className="request-modal__success-icon" aria-hidden="true">✓</div>
                <h2 id="request-modal-title" className="request-modal__title">
                  Спасибо!
                </h2>
                <p className="request-modal__success-text">
                  Наш менеджер свяжется в течение 2 часов
                </p>
                <button type="button" className="request-modal__submit" onClick={handleClose}>
                  Закрыть
                </button>
              </div>
            ) : (
              <>
                <h2 id="request-modal-title" className="request-modal__title">
                  Заявка на коммерческое предложение
                </h2>
                <p className="request-modal__subtitle">
                  Заполните форму — перезвоним в WhatsApp
                </p>

                <form className="request-form" onSubmit={handleSubmit} noValidate>
                  <label className="request-form__field">
                    <span className="request-form__label">Имя</span>
                    <input
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Ваше имя"
                      autoComplete="name"
                      required
                    />
                  </label>

                  <label className="request-form__field">
                    <span className="request-form__label">Телефон WhatsApp</span>
                    <input
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={handlePhoneChange}
                      onKeyDown={handlePhoneKeyDown}
                      onPaste={handlePhonePaste}
                      onBlur={handlePhoneBlur}
                      placeholder="+7 (700) 330 1999"
                      autoComplete="tel"
                      inputMode="numeric"
                      required
                      aria-invalid={phoneError ? 'true' : 'false'}
                      aria-describedby="phone-hint"
                    />
                    <span
                      id="phone-hint"
                      className={`request-form__hint${phoneError ? ' request-form__hint--error' : ''}`}
                    >
                      {phoneError ||
                        `Формат: +7 (XXX) XXX XXXX · ${phoneDigits.length}/${PHONE_DIGITS_LENGTH}`}
                    </span>
                  </label>

                  <label className="request-form__field">
                    <span className="request-form__label">Город</span>
                    <select name="city" value={form.city} onChange={handleChange}>
                      {formOptions.cities.map((option) => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  </label>

                  <label className="request-form__field">
                    <span className="request-form__label">Тип объекта</span>
                    <select name="objectType" value={form.objectType} onChange={handleChange}>
                      {formOptions.objectTypes.map((option) => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  </label>

                  <label className="request-form__field">
                    <span className="request-form__label">Тип системы</span>
                    <select name="systemType" value={form.systemType} onChange={handleChange}>
                      {formOptions.systemTypes.map((option) => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  </label>

                  <label className="request-form__field">
                    <span className="request-form__label">Мощность</span>
                    <select name="power" value={form.power} onChange={handleChange}>
                      {formOptions.powerRanges.map((option) => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  </label>

                  <label className="request-form__field request-form__field--full">
                    <span className="request-form__label">
                      Примечание <span className="request-form__optional">(необязательно)</span>
                    </span>
                    <textarea
                      name="note"
                      value={form.note}
                      onChange={handleChange}
                      placeholder="Дополнительные пожелания или вопросы"
                      rows={3}
                    />
                  </label>

                  {error && <p className="request-form__error" role="alert">{error}</p>}

                  <button
                    type="submit"
                    className="request-modal__submit"
                    disabled={status === 'submitting'}
                  >
                    {status === 'submitting' ? 'Отправка…' : 'Отправить заявку'}
                  </button>
                </form>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default RequestFormModal;
