export const PHONE_REGEX = /^\+7 \d{3} \d{3} \d{4}$/;
export const PHONE_DIGITS_LENGTH = 10;
export const PHONE_ERROR = 'Не правильный номер телефона';

export function formatKzPhone(value) {
  const digits = value.replace(/\D/g, '').replace(/^8/, '7').replace(/^7/, '').slice(0, 10);
  let result = '+7';
  if (digits.length > 0) result += ` ${digits.slice(0, 3)}`;
  if (digits.length > 3) result += ` ${digits.slice(3, 6)}`;
  if (digits.length > 6) result += ` ${digits.slice(6, 10)}`;
  return result;
}

export function phoneFromRequestForm(formatted) {
  return formatKzPhone(formatted);
}

const OBJECT_MAP = {
  Дом: 'HOUSE',
  Бизнес: 'OFFICE',
  Ферма: 'FARM',
  КФХ: 'FARM',
  Другое: 'OTHER',
};

const SYSTEM_MAP = {
  Сетевая: 'ON_GRID',
  Автономная: 'OFF_GRID',
  Гибридная: 'HYBRID',
  'Не знаю': 'ON_GRID',
};

const POWER_MAP = {
  '3-10 кВт': 6,
  '10-50 кВт': 30,
  '50-200 кВт': 100,
  '200+ кВт': 250,
};

export function mapRequestFormToLead(form) {
  const phone = phoneFromRequestForm(form.phone);
  const notes = [form.note, form.power ? `Мощность (диапазон): ${form.power}` : null]
    .filter(Boolean)
    .join('\n') || undefined;

  return {
    fullName: form.name.trim(),
    phone,
    city: form.city === 'Другой' ? 'Другой' : form.city,
    objectType: OBJECT_MAP[form.objectType] || 'OTHER',
    systemType: SYSTEM_MAP[form.systemType] || 'ON_GRID',
    capacityKw: POWER_MAP[form.power] || undefined,
    source: 'senergy-catalog',
    notes,
  };
}
