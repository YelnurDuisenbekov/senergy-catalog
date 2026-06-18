export const WEBHOOK_URL = process.env.REACT_APP_WEBHOOK_URL || '';

export const PHONE_PREFIX = '+7';
export const PHONE_DIGITS_LENGTH = 10;
export const PHONE_ERROR = 'Не правильный номер телефона';

export const initialFormState = {
  name: '',
  phone: PHONE_PREFIX,
  city: 'Шымкент',
  objectType: 'Дом',
  systemType: 'Не знаю',
  power: '3-10 кВт',
  note: '',
};

function extractPhoneDigits(rawValue) {
  let digits = rawValue.replace(/\D/g, '');

  if (digits.startsWith('7') || digits.startsWith('8')) {
    digits = digits.slice(1);
  }

  return digits.slice(0, PHONE_DIGITS_LENGTH);
}

export function formatPhoneInput(rawValue) {
  const digits = extractPhoneDigits(rawValue);

  if (digits.length === 0) {
    return PHONE_PREFIX;
  }

  const part1 = digits.slice(0, 3);
  const part2 = digits.slice(3, 6);
  const part3 = digits.slice(6, 10);

  if (digits.length <= 3) {
    return `${PHONE_PREFIX} (${part1}`;
  }

  if (digits.length <= 6) {
    return `${PHONE_PREFIX} (${part1}) ${part2}`;
  }

  return `${PHONE_PREFIX} (${part1}) ${part2} ${part3}`;
}

export function getPhoneDigits(phone) {
  return extractPhoneDigits(phone);
}

export function validatePhone(phone) {
  const digits = getPhoneDigits(phone);

  if (digits.length !== PHONE_DIGITS_LENGTH) {
    return PHONE_ERROR;
  }

  return null;
}

export const formOptions = {
  cities: ['Шымкент', 'Алматы', 'Астана', 'Другой'],
  objectTypes: ['Дом', 'Бизнес', 'Ферма', 'КФХ', 'Другое'],
  systemTypes: ['Сетевая', 'Автономная', 'Гибридная', 'Не знаю'],
  powerRanges: ['3-10 кВт', '10-50 кВт', '50-200 кВт', '200+ кВт'],
};

async function readResponseMessage(response) {
  try {
    const data = await response.json();
    if (typeof data.message === 'string') return data.message;
    if (typeof data.error === 'string') return data.error;
  } catch {
    // ignore non-JSON body
  }
  return null;
}

export async function submitRequestForm(data) {
  if (!WEBHOOK_URL) {
    throw new Error('WEBHOOK_URL не настроен. Добавьте REACT_APP_WEBHOOK_URL в .env');
  }

  let response;

  try {
    response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...data,
        submittedAt: new Date().toISOString(),
        source: 'senergy-catalog',
      }),
    });
  } catch {
    throw new Error(
      'Не удалось отправить заявку. Проверьте интернет или настройки webhook в n8n.'
    );
  }

  if (!response.ok) {
    const details = await readResponseMessage(response);

    if (response.status === 404) {
      throw new Error(
        details ||
          'Webhook не найден в n8n. Активируйте workflow и проверьте path: senergy-catalog'
      );
    }

    if (response.status === 500) {
      throw new Error(
        details
          ? `Ошибка в n8n: ${details}`
          : 'Ошибка в workflow n8n (500). Откройте Executions в n8n и посмотрите, какая нода упала.'
      );
    }

    throw new Error(details || `Ошибка отправки: ${response.status}`);
  }

  return response;
}
