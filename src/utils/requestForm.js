export const WEBHOOK_URL = process.env.REACT_APP_WEBHOOK_URL || '';

export const initialFormState = {
  name: '',
  phone: '',
  city: 'Шымкент',
  objectType: 'Дом',
  systemType: 'Не знаю',
  power: '3-10 кВт',
  note: '',
};

export const formOptions = {
  cities: ['Шымкент', 'Алматы', 'Астана', 'Другой'],
  objectTypes: ['Дом', 'Бизнес', 'Ферма', 'КФХ', 'Другое'],
  systemTypes: ['Сетевая', 'Автономная', 'Гибридная', 'Не знаю'],
  powerRanges: ['3-10 кВт', '10-50 кВт', '50-200 кВт', '200+ кВт'],
};

export async function submitRequestForm(data) {
  if (!WEBHOOK_URL) {
    throw new Error('WEBHOOK_URL не настроен. Добавьте REACT_APP_WEBHOOK_URL в .env');
  }

  const response = await fetch(WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...data,
      submittedAt: new Date().toISOString(),
      source: 'senergy-catalog',
    }),
  });

  if (!response.ok) {
    throw new Error(`Ошибка отправки: ${response.status}`);
  }

  return response;
}
